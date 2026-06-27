"use client";

import { useEffect, useState } from "react";
import { SearchBar } from "./SearchBar";
import { ChatListItem } from "./ChatListItem";
import { EmptyState } from "./EmptyState";
import { useAuth } from "@/hooks/useAuth";
import { listenToUserChats } from "@/repositories/ChatRepository";
import { useUIStore } from "@/store/uiStore";
import type { Chat } from "@/types/models";
import { motion, AnimatePresence } from "framer-motion";

export function ChatList() {
  const { user } = useAuth();
  const { searchQuery } = useUIStore();
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setChats([]);
      setLoading(false);
      return;
    }
    
    setLoading(true);
    const unsubscribe = listenToUserChats(user.uid, (fetchedChats) => {
      setChats(fetchedChats);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Note: True search would need to fetch other user profiles to filter by name.
  // For Phase 4 UI, we will filter locally based on lastMessage as a placeholder,
  // or we leave it visually functional but not fully working without full profiles loaded.
  const filteredChats = chats.filter(chat => 
    !searchQuery || 
    chat.lastMessage?.text?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full w-full bg-[var(--bg-primary)] border-r border-[var(--border-subtle)]">
      {/* Header */}
      <div className="px-5 py-4 flex items-center justify-between h-[72px] bg-[var(--bg-primary)] border-b border-[var(--border-subtle)]">
        <h1 className="text-xl font-bold text-[var(--text-primary)] tracking-wide">
          Chats
        </h1>
      </div>

      <SearchBar />

      <div className="flex-1 overflow-y-auto">
        <AnimatePresence>
          {loading ? (
            // Simple loading skeleton
            <div className="p-4 space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex gap-3 animate-pulse">
                  <div className="w-12 h-12 bg-[var(--bg-card)] rounded-full" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-4 bg-[var(--bg-card)] rounded w-1/2" />
                    <div className="h-3 bg-[var(--bg-card)] rounded w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredChats.length > 0 ? (
            filteredChats.map((chat) => (
              <motion.div
                key={chat.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <ChatListItem chat={chat} />
              </motion.div>
            ))
          ) : (
            <EmptyState type="no-chats" />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
