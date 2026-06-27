"use client";

import { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useUIStore } from "@/store/uiStore";
import { listenToMessages, markConversationAsRead } from "@/repositories/MessageRepository";
import { ChatHeader } from "./ChatHeader";
import { BottomBar } from "./BottomBar";
import { MessageBubble } from "./MessageBubble";
import { EmptyState } from "./EmptyState";
import type { Message } from "@/types/models";
import { Virtuoso } from "react-virtuoso";

export function ChatWindow() {
  const { user: currentUser } = useAuth();
  const currentUserId = currentUser?.uid ?? null;
  const { selectedChatId } = useUIStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [limitCount, setLimitCount] = useState(50);

  useEffect(() => {
    if (!selectedChatId || !currentUserId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMessages([]);
      setLimitCount(50);
      return;
    }

    setLoading(true);
    const unsubscribe = listenToMessages(
      selectedChatId, 
      limitCount, 
      currentUserId, 
      (fetchedMessages) => {
        setMessages(fetchedMessages);
        setLoading(false);
        // Mark conversation as read whenever new messages arrive
        markConversationAsRead(selectedChatId, currentUserId).catch(() => {});
      }
    );

    return () => unsubscribe();
  }, [selectedChatId, currentUserId, limitCount]);

  const loadMore = () => {
    setLimitCount((prev) => prev + 50);
  };

  // Memoize messages array for Virtuoso
  const memoizedMessages = useMemo(() => messages, [messages]);

  if (!selectedChatId) {
    return (
      <div className="hidden h-full flex-1 flex-col bg-[rgba(8,10,13,0.62)] md:flex">
        <EmptyState type="no-selection" />
      </div>
    );
  }

  return (
    <section className="relative flex h-full flex-1 flex-col overflow-hidden bg-[rgba(8,10,13,0.58)]">
      <ChatHeader chatId={selectedChatId} />

      {/* Messages Area */}
      <div className="relative flex-1 bg-[linear-gradient(180deg,rgba(255,255,255,0.018),rgba(255,255,255,0)_28%),var(--bg-primary)]">
        <div 
          className="pointer-events-none absolute inset-0 opacity-[0.035]" 
          style={{ backgroundImage: 'linear-gradient(var(--text-primary) 1px, transparent 1px), linear-gradient(90deg, var(--text-primary) 1px, transparent 1px)', backgroundSize: '40px 40px' }} 
        />
        
        <div className="absolute inset-0 flex flex-col px-4 pt-5 md:px-8">
          {loading ? (
            <div className="flex flex-1 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--border-subtle)] border-t-[var(--accent-primary)]" />
            </div>
          ) : (
            <Virtuoso
              data={memoizedMessages}
              initialTopMostItemIndex={memoizedMessages.length - 1}
              startReached={loadMore}
              followOutput="smooth"
              itemContent={(index, message) => (
                <MessageBubble 
                  key={message.id} 
                  message={message} 
                  isOwnMessage={message.senderId === currentUser?.uid} 
                />
              )}
              style={{ height: "100%" }}
              className="scrollbar-thin scrollbar-thumb-[var(--border-subtle)] scrollbar-track-transparent"
            />
          )}
        </div>
      </div>

      <BottomBar />
    </section>
  );
}
