"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getUserProfile } from "@/repositories/UserRepository";
import { Avatar } from "./Avatar";
import { MessageStatus } from "./MessageStatus";
import { useUIStore } from "@/store/uiStore";
import type { Chat, User } from "@/types/models";
import type { Timestamp } from "firebase/firestore";
import { cn } from "@/lib/utils";

interface ChatListItemProps {
  chat: Chat;
}

export function ChatListItem({ chat }: ChatListItemProps) {
  const { user: currentUser } = useAuth();
  const currentUserId = currentUser?.uid ?? null;
  const { selectedChatId, setSelectedChatId, setMobileView } = useUIStore();
  const [otherUser, setOtherUser] = useState<User | null>(null);

  useEffect(() => {
    if (!currentUserId || chat.type !== "direct") return;

    let cancelled = false;
    const otherUid = chat.participantUids.find((uid) => uid !== currentUserId);
    if (otherUid) {
      getUserProfile(otherUid).then((profile) => {
        if (!cancelled) setOtherUser(profile);
      });
    }
    return () => {
      cancelled = true;
    };
  }, [chat, currentUserId]);

  const isSelected = selectedChatId === chat.id;
  const unreadCount = currentUserId ? chat.unreadCounts[currentUserId] || 0 : 0;
  
  // Basic date formatting
  let timeString = "";
  if (chat.updatedAt) {
    // In a real app, convert Timestamp to Date
    // If it's serverTimestamp (FieldValue), it might be null initially on client
    const date = (chat.updatedAt as Timestamp)?.toDate?.() || new Date();
    timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  const handleClick = () => {
    setSelectedChatId(chat.id);
    setMobileView(false); // On mobile, clicking a chat opens the chat window
  };

  const name = chat.type === "group" ? chat.name : otherUser?.displayName || otherUser?.phoneNumber || "Unknown";
  const avatar = chat.type === "group" ? chat.avatarUrl : otherUser?.photoURL;
  const isOnline = chat.type === "direct" ? otherUser?.online : false;

  return (
    <div
      onClick={handleClick}
      className={cn(
        "group mb-2 flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-3 transition-all duration-200",
        isSelected
          ? "border-[rgba(49,196,141,0.34)] bg-[rgba(49,196,141,0.12)] shadow-[0_10px_30px_rgba(0,0,0,0.18)]"
          : "border-transparent bg-transparent hover:border-white/10 hover:bg-[rgba(255,255,255,0.045)]"
      )}
    >
      <Avatar
        src={avatar}
        fallback={name || "U"}
        size="lg"
        online={isOnline}
      />
      
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-baseline justify-between">
          <h3 className="truncate pr-2 text-[15px] font-semibold text-[var(--text-primary)]">
            {name}
          </h3>
          <span className={cn(
            "flex-shrink-0 text-[11px] font-medium",
            unreadCount > 0 ? "text-[var(--accent-primary)]" : "text-[var(--text-muted)]"
          )}>
            {timeString}
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex min-w-0 items-center gap-1 truncate pr-2 text-sm text-[var(--text-secondary)]">
            {chat.lastMessage && chat.lastMessage.senderId === currentUserId && (
              <MessageStatus status="READ" className="flex-shrink-0" /> // Simplified for UI only phase
            )}
            <span className="truncate">
              {chat.lastMessage?.text || "No messages yet"}
            </span>
          </div>
          
          {unreadCount > 0 && (
            <div className="flex h-5 min-w-5 flex-shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)] px-1.5 shadow-[0_0_16px_rgba(49,196,141,0.35)]">
              <span className="text-[10px] font-bold text-[#06110d]">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
