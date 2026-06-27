import { db, getMessagingInstance } from "@/lib/firebase";
import { doc, setDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { getToken, onMessage, type MessagePayload } from "firebase/messaging";
import type { DeviceToken } from "@/types/models";

/**
 * Requests notification permission from the user.
 */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (typeof window !== "undefined" && "Notification" in window) {
    return Notification.requestPermission();
  }
  return "denied";
}

/**
 * Gets the FCM token for the current device.
 */
export async function getFCMToken(): Promise<string | null> {
  try {
    const messaging = await getMessagingInstance();
    if (!messaging) return null;

    const token = await getToken(messaging, {
      vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
    });
    return token;
  } catch (error) {
    return null;
  }
}

/**
 * Helper to determine basic platform/browser info
 */
function getDeviceInfo() {
  const ua = navigator.userAgent;
  let browser = "Unknown";
  if (ua.indexOf("Firefox") > -1) browser = "Firefox";
  else if (ua.indexOf("SamsungBrowser") > -1) browser = "Samsung Browser";
  else if (ua.indexOf("Opera") > -1 || ua.indexOf("OPR") > -1) browser = "Opera";
  else if (ua.indexOf("Trident") > -1) browser = "IE";
  else if (ua.indexOf("Edge") > -1) browser = "Edge";
  else if (ua.indexOf("Chrome") > -1) browser = "Chrome";
  else if (ua.indexOf("Safari") > -1) browser = "Safari";

  let platform = "Unknown";
  if (ua.indexOf("Win") > -1) platform = "Windows";
  else if (ua.indexOf("Mac") > -1) platform = "MacOS";
  else if (ua.indexOf("X11") > -1) platform = "UNIX";
  else if (ua.indexOf("Linux") > -1) platform = "Linux";
  else if (/Android/.test(ua)) platform = "Android";
  else if (/iPhone|iPad|iPod/.test(ua)) platform = "iOS";

  return { browser, platform };
}

/**
 * Saves the FCM token to users/{uid}/devices/{token}
 */
export async function saveToken(uid: string, token: string): Promise<void> {
  if (!db) return;
  const { browser, platform } = getDeviceInfo();
  
  const deviceRef = doc(db, "users", uid, "devices", token);
  
  const deviceData: Partial<DeviceToken> = {
    token,
    browser,
    platform,
    updatedAt: serverTimestamp(),
    lastSeen: serverTimestamp(),
  };

  // setDoc with merge: true creates the doc with createdAt if it doesn't exist,
  // or updates updatedAt/lastSeen if it does.
  await setDoc(deviceRef, {
    ...deviceData,
    createdAt: serverTimestamp(), // Will be overwritten by merge if exists, but we want it on creation
  }, { merge: true });
}

/**
 * Removes a specific FCM token from the user's devices.
 */
export async function removeToken(uid: string, token: string): Promise<void> {
  if (!db) return;
  const deviceRef = doc(db, "users", uid, "devices", token);
  await deleteDoc(deviceRef);
}

/**
 * Listens to foreground messages.
 */
export async function listenToForegroundMessages(
  callback: (payload: MessagePayload) => void
): Promise<(() => void) | null> {
  const messaging = await getMessagingInstance();
  if (!messaging) return null;

  return onMessage(messaging, callback);
}
