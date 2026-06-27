import { db } from "@/lib/firebase";
import {
  collection,
  doc,
  setDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";

/**
 * Sets typing status for a specific user in a chat.
 * Uses firestore serverTimestamp() for updatedAt.
 */
export async function setTypingStatus(
  chatId: string,
  userId: string,
  isTyping: boolean
): Promise<void> {
  if (!db) return;
  const typingRef = doc(db, "chats", chatId, "typing", userId);
  await setDoc(typingRef, {
    isTyping,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Listens to active typing users in a chat in real-time.
 * Returns unsubscribe function.
 */
export function listenToChatTyping(
  chatId: string,
  callback: (typingUserIds: string[]) => void
): () => void {
  if (!db) {
    callback([]);
    return () => {};
  }
  const typingRef = collection(db, "chats", chatId, "typing");
  const q = query(typingRef, where("isTyping", "==", true));

  return onSnapshot(
    q,
    (snapshot) => {
      const typingUserIds: string[] = [];
      const now = Date.now();
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const updatedAt = data.updatedAt;

        // Auto-timeout typing indicators older than 10 seconds on the client side
        // to handle cases where a client tab closed or crashed without setting typing: false.
        if (updatedAt && typeof updatedAt.toMillis === "function") {
          const elapsed = now - updatedAt.toMillis();
          if (elapsed < 10000) {
            typingUserIds.push(docSnap.id);
          }
        } else {
          // If serverTimestamp hasn't resolved yet (local write latency), assume typing is fresh
          typingUserIds.push(docSnap.id);
        }
      });
      callback(typingUserIds);
    },
    (err) => {
      console.error("Error listening to chat typing:", err);
      callback([]);
    }
  );
}
