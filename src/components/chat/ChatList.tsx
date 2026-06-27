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
  const userId = user?.uid ?? null;
  const { searchQuery } = useUIStore();
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setChats([]);
      setLoading(false);
      return;
    }
    
    setLoading(true);
    const unsubscribe = listenToUserChats(userId, (fetchedChats) => {
      setChats(fetchedChats);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userId]);

  // Note: True search would need to fetch other user profiles to filter by name.
  // For Phase 4 UI, we will filter locally based on lastMessage as a placeholder,
  // or we leave it visually functional but not fully working without full profiles loaded.
  const filteredChats = chats.filter(chat => 
    !searchQuery || 
    chat.lastMessage?.text?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <section className="flex h-full w-full flex-col border-r border-[var(--border-subtle)] bg-[rgba(12,16,21,0.72)] backdrop-blur-2xl">
      {/* Header */}
      <div className="flex min-h-[86px] items-end justify-between px-5 pb-4 pt-5">
        <div>
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-primary)]">
            Inbox
          </span>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
            Chats
          </h1>
        </div>
        <div className="rounded-md border border-white/10 bg-[rgba(255,255,255,0.045)] px-2 py-1 text-xs font-medium text-[var(--text-secondary)]">
          {chats.length}
        </div>
      </div>

      <SearchBar />

      <div className="flex-1 overflow-y-auto px-3 py-3">
        <AnimatePresence>
          {loading ? (
            // Simple loading skeleton
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex animate-pulse gap-3 rounded-lg border border-white/5 bg-[rgba(255,255,255,0.035)] p-3">
                  <div className="h-12 w-12 rounded-full bg-[var(--bg-card)]" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-4 w-1/2 rounded bg-[var(--bg-card)]" />
                    <div className="h-3 w-3/4 rounded bg-[var(--bg-card)]" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredChats.length > 0 ? (
            filteredChats.map((chat, index) => (
              <motion.div
                key={chat.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: index * 0.025 }}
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
    </section>
  );
}
