import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import type { Chat, ChatParticipant } from "@/types/models";

/**
 * Helper to check if a direct chat between currentUserId and participantUid already exists.
 * Returns the chat ID if it exists, or null.
 */
export async function findExistingDirectChat(
  currentUserId: string,
  participantUid: string
): Promise<string | null> {
  if (!db) return null;
  const chatsRef = collection(db, "chats");

  // Query chats of type 'direct' where currentUserId is a participant
  const q = query(
    chatsRef,
    where("type", "==", "direct"),
    where("participantUids", "array-contains", currentUserId)
  );

  const snapshot = await getDocs(q);
  for (const docSnap of snapshot.docs) {
    const data = docSnap.data();
    const uids = data.participantUids as string[];
    if (uids && uids.includes(participantUid)) {
      return docSnap.id;
    }
  }

  return null;
}

/**
 * Creates a new one-to-one direct chat.
 * If a direct chat already exists between the two users, it returns the existing chat's ID.
 */
export async function createDirectChat(
  currentUserId: string,
  participantUid: string
): Promise<string> {
  if (!db) {
    throw new Error("Firestore is not initialized. Check configuration.");
  }

  // 1. Check if direct chat already exists
  const existingId = await findExistingDirectChat(
    currentUserId,
    participantUid
  );
  if (existingId) {
    return existingId;
  }

  // 2. If not, create a new one using an auto-generated ID
  const chatsRef = collection(db, "chats");
  const now = serverTimestamp();

  const participants: ChatParticipant[] = [
    { uid: currentUserId, role: "admin", joinedAt: now },
    { uid: participantUid, role: "member", joinedAt: now },
  ];

  const docRef = await addDoc(chatsRef, {
    participants,
    participantUids: [currentUserId, participantUid], // for easy querying
    lastMessage: null,
    unreadCounts: {
      [currentUserId]: 0,
      [participantUid]: 0,
    },
    type: "direct",
    name: null,
    avatarUrl: null,
    createdAt: now,
    updatedAt: now,
  });

  return docRef.id;
}

/**
 * Listens to all chats the given user is a participant in, ordered by updatedAt desc.
 */
export function listenToUserChats(
  userId: string,
  callback: (chats: Chat[]) => void
): () => void {
  if (!db) {
    callback([]);
    return () => {};
  }
  const chatsRef = collection(db, "chats");
  const q = query(
    chatsRef,
    where("participantUids", "array-contains", userId),
    orderBy("updatedAt", "desc")
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const chatsList: Chat[] = [];
      snapshot.forEach((docSnap) => {
        chatsList.push({
          id: docSnap.id,
          ...docSnap.data(),
        } as Chat);
      });
      callback(chatsList);
    },
    (err) => {
      console.error("Error listening to user chats:", err);
      callback([]);
    }
  );
}

export async function incrementUnreadCount(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _chatId: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _recipientId: string
): Promise<void> {
  // Cloud Functions handles unread counts securely. Client no longer updates it.
}

export async function resetUnreadCount(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _chatId: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _userId: string
): Promise<void> {
  // Cloud Functions handles unread counts securely. Client no longer updates it.
}
