import { db } from "@/lib/firebase";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import type { User } from "@/types/models";

/**
 * Helper to safely update a user, or create it if missing.
 */
async function safeUpdateUser(uid: string, data: Partial<User>) {
  if (!db) return;
  const userRef = doc(db, "users", uid);
  const snap = await getDoc(userRef);
  if (snap.exists()) {
    await updateDoc(userRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } else {
    await setDoc(userRef, {
      uid,
      displayName: null,
      email: null,
      phoneNumber: null,
      photoURL: null,
      online: true,
      lastSeen: serverTimestamp(),
      activeChatId: null,
      createdAt: serverTimestamp(),
      ...data,
      updatedAt: serverTimestamp(),
    });
  }
}

/**
 * Creates a user profile on first login (if not exists), or merges new profile data.
 * Always sets/updates timestamps using firestore serverTimestamp().
 */
export async function createOrUpdateProfile(
  uid: string,
  profileData: Partial<
    Omit<User, "uid" | "createdAt" | "updatedAt" | "online" | "lastSeen" | "activeChatId">
  >
): Promise<void> {
  await safeUpdateUser(uid, profileData);
}

/**
 * Gets a user profile by UID.
 */
export async function getUserProfile(uid: string): Promise<User | null> {
  if (!db) return null;
  const userRef = doc(db, "users", uid);
  const snap = await getDoc(userRef);
  if (!snap.exists()) return null;
  return snap.data() as User;
}

/**
 * Listens to a user profile in real-time.
 */
export function listenToUserProfile(
  uid: string,
  callback: (user: User | null) => void
): () => void {
  if (!db) {
    callback(null);
    return () => {};
  }
  const userRef = doc(db, "users", uid);
  return onSnapshot(
    userRef,
    (snap) => {
      if (!snap.exists()) {
        callback(null);
      } else {
        callback(snap.data() as User);
      }
    },
    (err) => {
      console.error("listenToUserProfile error:", err);
      callback(null);
    }
  );
}

/**
 * Updates a user's presence status (online/offline) and lastSeen time.
 */
export async function updateUserPresence(
  uid: string,
  online: boolean
): Promise<void> {
  await safeUpdateUser(uid, {
    online,
    lastSeen: serverTimestamp(),
  });
}

/**
 * Sets the user as online.
 */
export async function setOnline(uid: string): Promise<void> {
  await safeUpdateUser(uid, { online: true });
}

/**
 * Sets the user as offline and updates lastSeen.
 */
export async function setOffline(uid: string): Promise<void> {
  await safeUpdateUser(uid, {
    online: false,
    lastSeen: serverTimestamp(),
  });
}

/**
 * Sets the user's active chat.
 */
export async function setActiveChat(uid: string, chatId: string): Promise<void> {
  await safeUpdateUser(uid, { activeChatId: chatId });
}

/**
 * Clears the user's active chat.
 */
export async function clearActiveChat(uid: string): Promise<void> {
  await safeUpdateUser(uid, { activeChatId: null });
}

/**
 * Listens to a user's presence in real-time.
 */
export function listenToPresence(
  uid: string,
  callback: (user: User | null) => void
): () => void {
  return listenToUserProfile(uid, callback);
}
