import { db } from "./utils";
import * as admin from "firebase-admin";

/**
 * Updates the parent chat's metadata and increments unread counters for recipients.
 */
export async function updateChatMetadata(
  chatId: string,
  messageId: string,
  messageData: FirebaseFirestore.DocumentData,
  recipients: string[],
  senderUid: string
): Promise<void> {
  const chatRef = db.collection("chats").doc(chatId);

  await db.runTransaction(async (transaction) => {
    const chatDoc = await transaction.get(chatRef);
    if (!chatDoc.exists) {
      return;
    }

    const chatData = chatDoc.data();
    
    // Idempotency / Order check: 
    // If the chat already has a newer updatedAt timestamp than this message, 
    // we should ideally not overwrite it. Or, check if lastMessageId matches.
    // However, in a distributed system, relying on createdAt of the message is safer.
    const messageCreatedAt = messageData.createdAt;
    const chatUpdatedAt = chatData?.updatedAt;

    if (chatUpdatedAt && messageCreatedAt) {
      // If message is older than chat's last update, do not overwrite lastMessage
      if (messageCreatedAt.toMillis() < chatUpdatedAt.toMillis()) {
        return;
      }
    }

    // Build unreadCounts increments
    const currentUnread = chatData?.unreadCounts || {};
    const newUnreadCounts: Record<string, number> = { ...currentUnread };

    recipients.forEach((uid) => {
      newUnreadCounts[uid] = (newUnreadCounts[uid] || 0) + 1;
    });

    const type = messageData.attachments?.length > 0
      ? messageData.attachments[0].type
      : "text";

    const text = messageData.text || (type !== "text" ? `[${type}]` : "");

    transaction.update(chatRef, {
      lastMessage: {
        id: messageId,
        text: text,
        senderId: senderUid,
        type: type,
        createdAt: messageCreatedAt || admin.firestore.FieldValue.serverTimestamp(),
      },
      lastMessageType: type,
      lastSenderUid: senderUid,
      lastMessageId: messageId,
      updatedAt: messageCreatedAt || admin.firestore.FieldValue.serverTimestamp(),
      unreadCounts: newUnreadCounts,
    });
  });
}
