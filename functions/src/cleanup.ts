import { db } from "./utils";
import * as logger from "firebase-functions/logger";
import { messaging } from "firebase-admin";

/**
 * Removes invalid tokens from Firestore based on FCM response.
 */
export async function cleanupInvalidTokens(
  responses: messaging.SendResponse[],
  tokens: { token: string; uid: string }[]
): Promise<void> {
  const tokensToDelete: { token: string; uid: string }[] = [];

  responses.forEach((resp, idx) => {
    if (!resp.success && resp.error) {
      const errorCode = resp.error.code;
      if (
        errorCode === "messaging/invalid-registration-token" ||
        errorCode === "messaging/registration-token-not-registered"
      ) {
        tokensToDelete.push(tokens[idx]);
      }
    }
  });

  if (tokensToDelete.length === 0) return;

  const batch = db.batch();
  tokensToDelete.forEach(({ token, uid }) => {
    const docRef = db.collection("users").doc(uid).collection("devices").doc(token);
    batch.delete(docRef);
  });

  try {
    await batch.commit();
    logger.info(`Successfully cleaned up ${tokensToDelete.length} invalid tokens.`);
  } catch (error) {
    logger.error("Failed to clean up invalid tokens:", error);
  }
}
