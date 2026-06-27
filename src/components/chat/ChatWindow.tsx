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
  const { selectedChatId } = useUIStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [limitCount, setLimitCount] = useState(50);

  useEffect(() => {
    if (!selectedChatId || !currentUser) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMessages([]);
      setLimitCount(50);
      return;
    }

    setLoading(true);
    const unsubscribe = listenToMessages(
      selectedChatId, 
      limitCount, 
      currentUser.uid, 
      (fetchedMessages) => {
        setMessages(fetchedMessages);
        setLoading(false);
        // Mark conversation as read whenever new messages arrive
        markConversationAsRead(selectedChatId, currentUser.uid).catch(() => {});
      }
    );

    return () => unsubscribe();
  }, [selectedChatId, currentUser, limitCount]);

  const loadMore = () => {
    setLimitCount((prev) => prev + 50);
  };

  // Memoize messages array for Virtuoso
  const memoizedMessages = useMemo(() => messages, [messages]);

  if (!selectedChatId) {
    return (
      <div className="hidden md:flex flex-col flex-1 h-full bg-[var(--bg-primary)]">
        <EmptyState type="no-selection" />
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 h-full bg-[var(--bg-primary)] relative">
      <ChatHeader chatId={selectedChatId} />

      {/* Messages Area */}
      <div className="flex-1 relative bg-[var(--bg-primary)]">
        {/* Background Pattern Placeholder */}
        <div 
          className="absolute inset-0 opacity-[0.03] pointer-events-none" 
          style={{ backgroundImage: 'radial-gradient(var(--text-primary) 1px, transparent 1px)', backgroundSize: '24px 24px' }} 
        />
        
        <div className="absolute inset-0 flex flex-col pt-4 px-4 md:px-8">
          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[var(--accent-primary)]"></div>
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
              style={{ height: '100%' }}
              className="scrollbar-thin scrollbar-thumb-[var(--border-subtle)] scrollbar-track-transparent"
            />
          )}
        </div>
      </div>

      <BottomBar />
    </div>
  );
}
