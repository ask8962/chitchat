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
 * Creates a user profile on first login (if not exists), or merges new profile data.
 * Always sets/updates timestamps using firestore serverTimestamp().
 */
export async function createOrUpdateProfile(
  uid: string,
  profileData: Partial<
    Omit<User, "uid" | "createdAt" | "updatedAt" | "online" | "lastSeen">
  >
): Promise<void> {
  if (!db) {
    throw new Error("Firestore is not initialized. Check configuration.");
  }
  const userRef = doc(db, "users", uid);
  const now = serverTimestamp();

  const userSnap = await getDoc(userRef);
  if (!userSnap.exists()) {
    await setDoc(userRef, {
      uid,
      displayName: profileData.displayName ?? null,
      email: profileData.email ?? null,
      phoneNumber: profileData.phoneNumber ?? null,
      photoURL: profileData.photoURL ?? null,
      online: true,
      lastSeen: now,
      createdAt: now,
      updatedAt: now,
    });
  } else {
    await updateDoc(userRef, {
      ...profileData,
      updatedAt: now,
    });
  }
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
    () => {
      callback(null);
    }
  );
}

/**
 * Updates a user's presence status (online/offline) and lastSeen time.
 * (Kept for backwards compatibility if needed, but replaced by specific methods below)
 */
export async function updateUserPresence(
  uid: string,
  online: boolean
): Promise<void> {
  if (!db) return;
  const userRef = doc(db, "users", uid);
  await updateDoc(userRef, {
    online,
    lastSeen: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/**
 * Sets the user as online.
 */
export async function setOnline(uid: string): Promise<void> {
  if (!db) return;
  const userRef = doc(db, "users", uid);
  await updateDoc(userRef, {
    online: true,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Sets the user as offline and updates lastSeen.
 */
export async function setOffline(uid: string): Promise<void> {
  if (!db) return;
  const userRef = doc(db, "users", uid);
  await updateDoc(userRef, {
    online: false,
    lastSeen: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/**
 * Sets the user's active chat.
 */
export async function setActiveChat(uid: string, chatId: string): Promise<void> {
  if (!db) return;
  const userRef = doc(db, "users", uid);
  await updateDoc(userRef, {
    activeChatId: chatId,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Clears the user's active chat.
 */
export async function clearActiveChat(uid: string): Promise<void> {
  if (!db) return;
  const userRef = doc(db, "users", uid);
  await updateDoc(userRef, {
    activeChatId: null,
    updatedAt: serverTimestamp(),
  });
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
