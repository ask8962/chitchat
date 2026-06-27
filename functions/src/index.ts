import { onDocumentCreated } from "firebase-functions/v2/firestore";
import * as logger from "firebase-functions/logger";
import { db } from "./utils";
import { updateChatMetadata } from "./chatMetadata";
import { sendNotifications } from "./notifications";

export const onMessageCreated = onDocumentCreated(
  {
    document: "chats/{chatId}/messages/{messageId}",
    region: "us-central1", // Configure appropriately for production
    // Ensure idempotency for retries
    retry: true,
  },
  async (event) => {
    const snapshot = event.data;
    if (!snapshot) {
      logger.info("No data associated with the event.");
      return;
    }

    const { chatId, messageId } = event.params;
    const messageData = snapshot.data();
    const senderUid = messageData.senderId;

    // Optional idempotency check via Firestore if eventId tracking is strict
    // Since Firebase Gen 2 can deliver events at least once, we could use event.id
    const eventRef = db.collection("_events").doc(event.id);
    const eventDoc = await eventRef.get();
    if (eventDoc.exists) {
      logger.info(`Event ${event.id} already processed. Skipping.`);
      return;
    }

    try {
      const chatDoc = await db.collection("chats").doc(chatId).get();
      if (!chatDoc.exists) {
        logger.error(`Chat ${chatId} not found`);
        return;
      }

      const chatData = chatDoc.data();
      const participantUids: string[] = chatData?.participantUids || [];
      const recipients = participantUids.filter((uid) => uid !== senderUid);

      // Execute Chat Metadata Update and Notification Sending Concurrently
      await Promise.all([
        updateChatMetadata(chatId, messageId, messageData, recipients, senderUid),
        sendNotifications(chatId, messageId, messageData, recipients, senderUid)
      ]);

      // Record successful processing of this event ID to ensure idempotency
      await eventRef.set({ processedAt: new Date() });
      
      logger.info(`Successfully processed message ${messageId} for chat ${chatId}`, {
        chatId,
        messageId,
        senderUid,
        executionTime: Date.now(),
      });
    } catch (error) {
      logger.error("Error processing onMessageCreated", {
        error,
        chatId,
        messageId,
        senderUid
      });
      // Throwing error allows the function to be retried (since retry: true)
      throw error;
    }
  }
);
