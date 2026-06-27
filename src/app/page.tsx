"use client";

import { useAuth } from "@/hooks/useAuth";
import { useUIStore } from "@/store/uiStore";
import { Sidebar } from "@/components/chat/Sidebar";
import { ChatList } from "@/components/chat/ChatList";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { ProfileDrawer } from "@/components/chat/ProfileDrawer";
import { usePresenceManager } from "@/hooks/usePresenceManager";
import { useNotificationManager } from "@/hooks/useNotificationManager";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function Home() {
  const { user, loading } = useAuth();
  const { selectedChatId, mobileView } = useUIStore();
  
  // Initialize lifecycle managers
  usePresenceManager();
  useNotificationManager();

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[var(--bg-primary)]">
        <div className="h-12 w-12 rounded-full border-2 border-[var(--border-subtle)] border-t-[var(--accent-primary)] animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null; // AuthGuard handles redirect
  }

  return (
    <main className="h-screen w-screen overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans">
      {/* Desktop & Tablet Layout (3 columns) */}
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.995 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className="hidden h-full w-full p-3 md:flex"
      >
        <div className="flex h-full w-full overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--glass-surface)] shadow-[var(--shadow-soft)] backdrop-blur-2xl">
          <Sidebar />
          <div className="relative h-full w-[340px] flex-shrink-0 lg:w-[396px]">
            <ProfileDrawer />
            <ChatList />
          </div>
          <ChatWindow />
        </div>
      </motion.div>

      {/* Mobile Layout */}
      <div className="relative flex h-full w-full overflow-hidden md:hidden">
        <div 
          className={cn(
            "absolute inset-0 h-full w-full transition-transform duration-300 ease-out",
            mobileView && selectedChatId ? "-translate-x-full" : "translate-x-0"
          )}
        >
          <div className="flex h-full">
            <Sidebar />
            <div className="flex-1 relative">
              <ProfileDrawer />
              <ChatList />
            </div>
          </div>
        </div>

        <div 
          className={cn(
            "absolute inset-0 h-full w-full bg-[var(--bg-primary)] transition-transform duration-300 ease-out",
            mobileView && selectedChatId ? "translate-x-0" : "translate-x-full"
          )}
        >
          <ChatWindow />
        </div>
      </div>
    </main>
  );
}
