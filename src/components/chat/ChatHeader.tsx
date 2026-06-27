"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { listenToPresence } from "@/repositories/UserRepository";
import { listenToChatTyping } from "@/repositories/TypingRepository";
import { Avatar } from "./Avatar";
import { MoreVertical, Search, ArrowLeft } from "lucide-react";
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
  const { setMobileView, setSelectedChatId } = useUIStore();
  const [chat, setChat] = useState<Chat | null>(null);
  const [otherUser, setOtherUser] = useState<User | null>(null);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);

  useEffect(() => {
    if (!db || !currentUser) return;
    
    let unsubPresence: (() => void) | undefined;
    
    getDoc(doc(db, "chats", chatId)).then(snap => {
      if (snap.exists()) {
        const c = snap.data() as Chat;
        setChat(c);
        if (c.type === "direct") {
          const otherUid = c.participantUids.find(uid => uid !== currentUser.uid);
          if (otherUid) {
            unsubPresence = listenToPresence(otherUid, (u) => {
              setOtherUser(u);
            });
          }
        }
      }
    });

    const unsubTyping = listenToChatTyping(chatId, (users) => {
      setTypingUsers(users.filter(uid => uid !== currentUser.uid));
    });

    return () => {
      unsubTyping();
      if (unsubPresence) unsubPresence();
    };
  }, [chatId, currentUser]);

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
    <div className="h-[72px] bg-[var(--bg-secondary)] border-b border-[var(--border-subtle)] px-4 flex items-center justify-between shadow-sm z-10 flex-shrink-0">
      <div className="flex items-center gap-3">
        {/* Back button for mobile */}
        <button 
          onClick={() => {
            setSelectedChatId(null);
            setMobileView(false);
          }}
          className="md:hidden p-2 -ml-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-full focus:outline-none"
        >
          <ArrowLeft size={24} />
        </button>

        <Avatar src={avatar} fallback={name || "U"} size="md" online={isOnline} />
        <div className="flex flex-col">
          <span className="font-semibold text-[var(--text-primary)] truncate max-w-[200px] md:max-w-[300px]">{name}</span>
          <span className={cn(
            "text-xs truncate max-w-[200px] md:max-w-[300px]",
            isTyping ? "text-[var(--accent-primary)] font-medium" : "text-[var(--text-secondary)]"
          )}>
            {subtitle}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 text-[var(--text-secondary)]">
        <button className="p-2 hover:bg-[var(--bg-card-hover)] rounded-full transition-colors focus:outline-none">
          <Search size={20} />
        </button>
        <button className="p-2 hover:bg-[var(--bg-card-hover)] rounded-full transition-colors focus:outline-none">
          <MoreVertical size={20} />
        </button>
      </div>
    </div>
  );
}
