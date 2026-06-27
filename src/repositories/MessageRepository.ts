import { db } from "@/lib/firebase";
import {
  collection,
  doc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  writeBatch,
  updateDoc,
  onSnapshot,
  arrayUnion,
  serverTimestamp,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import type { Message, Attachment } from "@/types/models";

/**
 * Sends a message in a chat using a writeBatch to atomically:
 * 1. Write the new message document to the subcollection chats/{chatId}/messages.
 * 2. Update the chat's lastMessage field and updatedAt timestamp.
 */
export async function sendMessage(
  chatId: string,
  participantUids: string[],
  messageData: Omit<Message, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  if (!db) {
    throw new Error("Firestore is not initialized. Check configuration.");
  }

  const batch = writeBatch(db);
  const messagesRef = collection(db, "chats", chatId, "messages");
  const messageRef = doc(messagesRef); // Auto-generated ID

  const now = serverTimestamp();
  const messageId = messageRef.id;

  // Set message doc
  batch.set(messageRef, {
    id: messageId,
    chatId,
    senderId: messageData.senderId,
    text: messageData.text,
    attachments: messageData.attachments || [],
    status: messageData.status || "SENDING",
    replyTo: messageData.replyTo || null,
    readBy: messageData.readBy || [messageData.senderId],
    deliveredTo: messageData.deliveredTo || [],
    isEdited: false,
    isDeleted: false,
    deletedAt: null,
    deletedFor: [],
    createdAt: now,
    updatedAt: now,
  });

  // Calculate descriptive last message preview text
  let previewText = messageData.text;
  if (!previewText && messageData.attachments && messageData.attachments.length > 0) {
    const firstAttachment = messageData.attachments[0];
    previewText = `[Attachment: ${firstAttachment.type || "file"}]`;
  }

  // Update parent chat
  // Batch update removed as Cloud Functions handles lastMessage and unreadCounts
  // batch.update(chatRef, chatUpdates);

  await batch.commit();
  return messageId;
}

/**
 * Listens to the latest messages in a chat in real-time.
 */
export function listenToMessages(
  chatId: string,
  limitCount: number,
  currentUserId: string,
  callback: (messages: Message[]) => void
): () => void {
  if (!db) {
    callback([]);
    return () => {};
  }
  const messagesRef = collection(db, "chats", chatId, "messages");
  const q = query(
    messagesRef,
    orderBy("createdAt", "desc"),
    limit(limitCount)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const messagesList: Message[] = [];
      snapshot.forEach((docSnap) => {
        const msg = { id: docSnap.id, ...docSnap.data() } as Message;
        messagesList.push(msg);

        // Business Logic: Automatically mark received SENT messages as DELIVERED
        if (msg.senderId !== currentUserId && msg.status === "SENT") {
          // This happens asynchronously in the background.
          updateMessageStatus(chatId, msg.id, "DELIVERED", currentUserId).catch(err => {
            console.error("Failed to mark DELIVERED:", err);
          });
        }
      });
      // Return in chronological order (oldest to newest)
      callback(messagesList.reverse());
    },
    (err) => {
      console.error("Error listening to messages:", err);
      callback([]);
    }
  );
}

/**
 * Paginates past messages using startAfter.
 */
export async function paginateMessages(
  chatId: string,
  lastVisibleDoc: QueryDocumentSnapshot<DocumentData> | null,
  limitCount: number
): Promise<{
  messages: Message[];
  lastVisible: QueryDocumentSnapshot<DocumentData> | null;
}> {
  if (!db) return { messages: [], lastVisible: null };
  const messagesRef = collection(db, "chats", chatId, "messages");

  let q = query(
    messagesRef,
    orderBy("createdAt", "desc"),
    limit(limitCount)
  );

  if (lastVisibleDoc) {
    q = query(q, startAfter(lastVisibleDoc));
  }

  const snapshot = await getDocs(q);
  const messagesList: Message[] = [];
  snapshot.forEach((docSnap) => {
    messagesList.push({
      id: docSnap.id,
      ...docSnap.data(),
    } as Message);
  });

  const lastDoc = snapshot.docs.length > 0 ? snapshot.docs[snapshot.docs.length - 1] : null;

  return {
    messages: messagesList,
    lastVisible: lastDoc,
  };
}

/**
 * Updates message status (e.g. SENT, DELIVERED, READ, CANCELLED) and appends UIDs to arrays.
 */
export async function updateMessageStatus(
  chatId: string,
  messageId: string,
  status: Message["status"],
  userId: string
): Promise<void> {
  if (!db) return;
  const messageRef = doc(db, "chats", chatId, "messages", messageId);
  
  const updates: Record<string, unknown> = {
    status,
    updatedAt: serverTimestamp(),
  };

  if (status === "READ") {
    updates.readBy = arrayUnion(userId);
  } else if (status === "DELIVERED") {
    updates.deliveredTo = arrayUnion(userId);
  }

  await updateDoc(messageRef, updates);
}

/**
 * Updates the URL and status of an attachment inside a message.
 */
export async function updateAttachmentUrls(
  chatId: string,
  messageId: string,
  updatedAttachments: Attachment[]
): Promise<void> {
  if (!db) return;
  const messageRef = doc(db, "chats", chatId, "messages", messageId);
  await updateDoc(messageRef, {
    attachments: updatedAttachments,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Marks all unread messages in a chat as READ for the current user,
 * and resets their unread count to 0 in the chat document.
 */
export async function markConversationAsRead(
  chatId: string,
  currentUserId: string
): Promise<void> {
  if (!db) return;
  const messagesRef = collection(db, "chats", chatId, "messages");
  
  // Query messages not sent by current user and not READ
  const q = query(
    messagesRef,
    where("senderId", "!=", currentUserId)
  );

  const snapshot = await getDocs(q);
  const batch = writeBatch(db);
  const now = serverTimestamp();
  
  let hasUnread = false;
  
  snapshot.forEach(docSnap => {
    const data = docSnap.data() as Message;
    if (data.status !== "READ" && !data.readBy?.includes(currentUserId)) {
      hasUnread = true;
      batch.update(docSnap.ref, {
        status: "READ",
        readBy: arrayUnion(currentUserId),
        updatedAt: now,
      });
    }
  });

  if (hasUnread) {
    // Cloud Functions handles unread counts securely. Client no longer resets it here to avoid rule violations.
    await batch.commit();
  }
}


/**
 * Edits message content and updates parent chat if it is the last message.
 */
export async function editMessage(
  chatId: string,
  messageId: string,
  newText: string
): Promise<void> {
  if (!db) return;
  const messageRef = doc(db, "chats", chatId, "messages", messageId);

  // 1. Update message
  await updateDoc(messageRef, {
    text: newText,
    isEdited: true,
    updatedAt: serverTimestamp(),
  });

  // 2. Client no longer updates parent chat metadata to enforce single source of truth (Cloud Functions)
}

/**
 * Soft deletes a message by setting flag and updating text.
 */
export async function softDeleteMessage(
  chatId: string,
  messageId: string
): Promise<void> {
  if (!db) return;
  const messageRef = doc(db, "chats", chatId, "messages", messageId);
  const now = serverTimestamp();

  // 1. Soft delete message
  await updateDoc(messageRef, {
    text: "This message was deleted",
    attachments: [],
    isDeleted: true,
    deletedAt: now,
    updatedAt: now,
  });

  // 2. Client no longer updates parent chat metadata to enforce single source of truth (Cloud Functions)
}
