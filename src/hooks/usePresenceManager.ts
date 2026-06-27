"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useUIStore } from "@/store/uiStore";
import { setOnline, setOffline, setActiveChat, clearActiveChat } from "@/repositories/UserRepository";

export function usePresenceManager() {
  const { user } = useAuth();
  const { selectedChatId } = useUIStore();
  const offlineTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isOnlineRef = useRef<boolean>(true); // track intended state to avoid duplicate writes

  // 1. Handle activeChatId updates
  useEffect(() => {
    if (!user) return;
    if (selectedChatId) {
      setActiveChat(user.uid, selectedChatId).catch(console.error);
    } else {
      clearActiveChat(user.uid).catch(console.error);
    }
  }, [user, selectedChatId]);

  // 2. Handle browser lifecycle events for online/offline presence
  useEffect(() => {
    if (!user) return;

    // Immediately mark as online when the hook mounts (user signs in / opens app)
    setOnline(user.uid).catch(console.error);
    isOnlineRef.current = true;

    const goOnline = () => {
      if (offlineTimerRef.current) {
        clearTimeout(offlineTimerRef.current);
        offlineTimerRef.current = null;
      }
      if (!isOnlineRef.current) {
        setOnline(user.uid).catch(console.error);
        isOnlineRef.current = true;
      }
    };

    const goOfflineDelayed = () => {
      // Avoid starting multiple timers if already offline or timing out
      if (offlineTimerRef.current || !isOnlineRef.current) return;
      
      // 45 seconds grace period for tab switching
      offlineTimerRef.current = setTimeout(() => {
        setOffline(user.uid).catch(console.error);
        isOnlineRef.current = false;
        offlineTimerRef.current = null;
      }, 45000);
    };

    const goOfflineImmediate = () => {
      if (offlineTimerRef.current) {
        clearTimeout(offlineTimerRef.current);
        offlineTimerRef.current = null;
      }
      setOffline(user.uid).catch(console.error);
      isOnlineRef.current = false;
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        goOnline();
      } else {
        goOfflineDelayed();
      }
    };

    const handleNetworkOnline = () => goOnline();
    const handleNetworkOffline = () => goOfflineImmediate();

    // Use pagehide and beforeunload to attempt immediate offline write when closing
    const handleUnload = () => goOfflineImmediate();

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("online", handleNetworkOnline);
    window.addEventListener("offline", handleNetworkOffline);
    window.addEventListener("pagehide", handleUnload);
    window.addEventListener("beforeunload", handleUnload);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("online", handleNetworkOnline);
      window.removeEventListener("offline", handleNetworkOffline);
      window.removeEventListener("pagehide", handleUnload);
      window.removeEventListener("beforeunload", handleUnload);
      
      if (offlineTimerRef.current) {
        clearTimeout(offlineTimerRef.current);
      }
      // Attempt to go offline immediately upon cleanup (e.g. component unmount/logout)
      goOfflineImmediate();
    };
  }, [user]);

  return null;
}
