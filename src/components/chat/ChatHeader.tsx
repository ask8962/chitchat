"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { listenToPresence } from "@/repositories/UserRepository";
import { listenToChatTyping } from "@/repositories/TypingRepository";
import { Avatar } from "./Avatar";
import { ArrowLeft, MoreVertical, Search, ShieldCheck } from "lucide-react";
import { useUIStore } from "@/store/uiStore";
import type { Chat, User } from "@/types/models";
import { doc, getDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import { format, isToday, isYesterday } from "date-fns";

interface ChatHeaderProps {
  chatId: string;
}

function formatLastSeen(lastSeen: unknown): string {
  if (!lastSeen) return "Offline";
  
  let date: Date | null = null;
  if (lastSeen instanceof Timestamp) {
    date = lastSeen.toDate();
  } else if (typeof lastSeen === 'object' && 'toDate' in lastSeen && typeof (lastSeen as { toDate: unknown }).toDate === 'function') {
    date = (lastSeen as { toDate: () => Date }).toDate();
  } else if (typeof lastSeen === 'object' && 'seconds' in lastSeen && typeof (lastSeen as { seconds: unknown }).seconds === 'number') {
    date = new Date((lastSeen as { seconds: number }).seconds * 1000);
  }

  if (!date) {
    return "Offline"; // Fallback for FieldValue or unknown formats
  }

  if (isToday(date)) {
    return `Last seen today at ${format(date, "HH:mm")}`;
  } else if (isYesterday(date)) {
    return `Last seen yesterday at ${format(date, "HH:mm")}`;
  } else {
    return `Last seen ${format(date, "dd MMM yyyy HH:mm")}`;
  }
}

export function ChatHeader({ chatId }: ChatHeaderProps) {
  const { user: currentUser } = useAuth();
  const currentUserId = currentUser?.uid ?? null;
  const { setMobileView, setSelectedChatId } = useUIStore();
  const [chat, setChat] = useState<Chat | null>(null);
  const [otherUser, setOtherUser] = useState<User | null>(null);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);

  useEffect(() => {
    if (!db || !currentUserId) return;
    
    let cancelled = false;
    let unsubPresence: (() => void) | undefined;
    
    getDoc(doc(db, "chats", chatId)).then(snap => {
      if (cancelled) return;

      if (snap.exists()) {
        const c = snap.data() as Chat;
        setChat(c);
        if (c.type === "direct") {
          const otherUid = c.participantUids.find(uid => uid !== currentUserId);
          if (otherUid) {
            unsubPresence = listenToPresence(otherUid, (u) => {
              setOtherUser(u);
            });
          }
        }
      } else {
        setChat(null);
        setOtherUser(null);
      }
    }).catch((err) => {
      if (!cancelled) {
        console.error("Failed to load chat header:", err);
      }
    });

    const unsubTyping = listenToChatTyping(chatId, (users) => {
      setTypingUsers(users.filter(uid => uid !== currentUserId));
    });

    return () => {
      cancelled = true;
      unsubTyping();
      if (unsubPresence) unsubPresence();
    };
  }, [chatId, currentUserId]);

  const name = chat?.type === "group" ? chat.name : otherUser?.displayName || otherUser?.phoneNumber || "Loading...";
  const avatar = chat?.type === "group" ? chat.avatarUrl : otherUser?.photoURL;
  const isOnline = chat?.type === "direct" ? !!otherUser?.online : false;
  const isTyping = typingUsers.length > 0;

  let subtitle = "Offline";
  if (isTyping) {
    subtitle = "typing...";
  } else if (isOnline) {
    subtitle = "Online";
  } else if (otherUser?.lastSeen) {
    subtitle = formatLastSeen(otherUser.lastSeen);
  }

  return (
    <header className="z-10 flex h-[78px] flex-shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-[rgba(13,17,22,0.78)] px-4 shadow-[0_16px_50px_rgba(0,0,0,0.18)] backdrop-blur-2xl">
      <div className="flex min-w-0 items-center gap-3">
        {/* Back button for mobile */}
        <button 
          onClick={() => {
            setSelectedChatId(null);
            setMobileView(false);
          }}
          className="-ml-2 rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] focus:outline-none md:hidden"
        >
          <ArrowLeft size={24} />
        </button>

        <Avatar src={avatar} fallback={name || "U"} size="md" online={isOnline} />
        <div className="flex min-w-0 flex-col">
          <span className="max-w-[200px] truncate text-[15px] font-semibold text-[var(--text-primary)] md:max-w-[360px]">{name}</span>
          <span className={cn(
            "max-w-[200px] truncate text-xs md:max-w-[360px]",
            isTyping ? "text-[var(--accent-primary)] font-medium" : "text-[var(--text-secondary)]"
          )}>
            {subtitle}
          </span>
        </div>
        <div className="hidden items-center gap-1 rounded-md border border-white/10 bg-[rgba(255,255,255,0.045)] px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] lg:flex">
          <ShieldCheck size={13} className="text-[var(--accent-primary)]" />
          Private
        </div>
      </div>

      <div className="flex items-center gap-2 text-[var(--text-secondary)]">
        <button className="rounded-lg p-2 transition-colors hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] focus:outline-none">
          <Search size={20} />
        </button>
        <button className="rounded-lg p-2 transition-colors hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] focus:outline-none">
          <MoreVertical size={20} />
        </button>
      </div>
    </header>
  );
}
