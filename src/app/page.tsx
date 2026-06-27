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

export default function Home() {
  const { user, loading } = useAuth();
  const { selectedChatId, mobileView } = useUIStore();
  
  // Initialize lifecycle managers
  usePresenceManager();
  useNotificationManager();

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[var(--bg-primary)]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[var(--accent-primary)]"></div>
      </div>
    );
  }

  if (!user) {
    return null; // AuthGuard handles redirect
  }

  return (
    <main className="flex h-screen w-screen overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans">
      {/* Desktop & Tablet Layout (3 columns) */}
      <div className="hidden md:flex w-full h-full">
        <Sidebar />
        <div className="w-[320px] lg:w-[380px] h-full flex-shrink-0 relative">
          <ProfileDrawer />
          <ChatList />
        </div>
        <ChatWindow />
      </div>

      {/* Mobile Layout */}
      <div className="flex md:hidden w-full h-full relative">
        <div 
          className={cn(
            "absolute inset-0 w-full h-full transition-transform duration-300",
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
            "absolute inset-0 w-full h-full transition-transform duration-300 bg-[var(--bg-primary)]",
            mobileView && selectedChatId ? "translate-x-0" : "translate-x-full"
          )}
        >
          <ChatWindow />
        </div>
      </div>
    </main>
  );
}
