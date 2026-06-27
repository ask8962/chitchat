import { db, messaging } from "./utils";
import * as logger from "firebase-functions/logger";
import { cleanupInvalidTokens } from "./cleanup";
import { MulticastMessage } from "firebase-admin/messaging";

/**
 * Sends multicast FCM notifications to recipients, handling suppression and batching.
 */
export async function sendNotifications(
  chatId: string,
  messageId: string,
  messageData: FirebaseFirestore.DocumentData,
  recipients: string[],
  senderUid: string
): Promise<void> {
  const senderDoc = await db.collection("users").doc(senderUid).get();
  const senderName = senderDoc.data()?.displayName || "Someone";

  const tokensPayload: { token: string; uid: string }[] = [];

  // Fetch recipients' activeChatId and device tokens
  const recipientPromises = recipients.map(async (uid) => {
    const userDoc = await db.collection("users").doc(uid).get();
    if (!userDoc.exists) return;

    const userData = userDoc.data();
    // Suppression: if the user is currently looking at this chat, skip FCM
    if (userData?.activeChatId === chatId) {
      return;
    }

    // Fetch device tokens
    const devicesSnapshot = await db.collection("users").doc(uid).collection("devices").get();
    devicesSnapshot.forEach((doc) => {
      const data = doc.data();
      if (data.token) {
        tokensPayload.push({ token: data.token, uid });
      }
    });
  });

  await Promise.all(recipientPromises);

  if (tokensPayload.length === 0) {
    return;
  }

  const type = messageData.attachments?.length > 0
    ? messageData.attachments[0].type
    : "text";
  const bodyText = messageData.text || (type !== "text" ? `[${type}]` : "New message");

  // Construct message payloads (max 500 per batch per FCM limits)
  // Wait, `sendEachForMulticast` accepts max 500 tokens.
  const batchSize = 500;
  for (let i = 0; i < tokensPayload.length; i += batchSize) {
    const batchTokens = tokensPayload.slice(i, i + batchSize);
    const tokens = batchTokens.map((t) => t.token);

    const message: MulticastMessage = {
      tokens,
      data: {
        title: senderName,
        body: bodyText,
        chatId: chatId,
        messageId: messageId,
        senderUid: senderUid,
        senderName: senderName,
        timestamp: messageData.createdAt ? messageData.createdAt.toMillis().toString() : Date.now().toString(),
      },
      // Optionally include notification object if we want standard UI
      // But we handle it mostly via service worker data payload or standard
      notification: {
        title: senderName,
        body: bodyText,
      }
    };

    try {
      const response = await messaging.sendEachForMulticast(message);
      if (response.failureCount > 0) {
        await cleanupInvalidTokens(response.responses, batchTokens);
      }
    } catch (error) {
      logger.error("Error sending multicast message batch", { error });
    }
  }
}
