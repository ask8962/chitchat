"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useUIStore } from "@/store/uiStore";
import { 
  requestNotificationPermission, 
  getFCMToken, 
  saveToken, 
  removeToken, 
  listenToForegroundMessages 
} from "@/repositories/NotificationRepository";

export function useNotificationManager() {
  const { user } = useAuth();
  const userId = user?.uid ?? null;
  const currentTokenRef = useRef<string | null>(null);
  const lastUidRef = useRef<string | null>(null);

  useEffect(() => {
    if (!userId) {
      // User logged out, attempt to remove the token
      if (currentTokenRef.current && lastUidRef.current) {
        removeToken(lastUidRef.current, currentTokenRef.current).catch(() => {});
        currentTokenRef.current = null;
      }
      return;
    }

    let cancelled = false;
    lastUidRef.current = userId;

    // Setup function for notifications
    const setupNotifications = async () => {
      try {
        const permission = await requestNotificationPermission();
        if (cancelled) return;

        if (permission === "granted") {
          const token = await getFCMToken();
          if (cancelled) return;

          if (token) {
            currentTokenRef.current = token;
            await saveToken(userId, token);
          }
        }
      } catch (error) {
        console.error("Failed to setup notifications:", error);
      }
    };

    setupNotifications();

    let unsubscribeForeground: (() => void) | null = null;
    
    // Listen for foreground messages
    listenToForegroundMessages((payload) => {
      const incomingChatId = payload.data?.chatId;
      
      // Access the freshest selectedChatId from Zustand getState to avoid dependency loops
      const currentActiveChatId = useUIStore.getState().selectedChatId;

      // Suppress browser notification if the user is already looking at this chat
      if (currentActiveChatId === incomingChatId) {
        return; // Suppress notification, UI will update via Firestore listener naturally
      }

      // Display browser notification natively if supported and allowed
      if ("Notification" in window && Notification.permission === "granted") {
        const title = payload.data?.title || payload.notification?.title || "New Message";
        const options = {
          body: payload.data?.body || payload.notification?.body || "You have a new message",
          icon: payload.data?.icon || "/icon.png",
          image: payload.data?.image,
        };
        new Notification(title, options);
      }
    }).then((unsub) => {
      if (cancelled) {
        unsub?.();
        return;
      }

      unsubscribeForeground = unsub;
    }).catch(console.error);

    return () => {
      cancelled = true;
      if (unsubscribeForeground) {
        unsubscribeForeground();
      }
      // On unmount (if not logged out, just closing tab), we don't necessarily want to remove the token
      // We only remove the token when explicitly logged out, which is handled above by checking `!user`
    };
  }, [userId]); // Only run on user auth state changes to avoid unnecessary token fetches

  return null;
}
