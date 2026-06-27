"use client";

import { useAuth } from "@/hooks/useAuth";
import { useUIStore } from "@/store/uiStore";
import { Avatar } from "./Avatar";
import { ThemeToggle } from "./ThemeToggle";
import { MessageSquarePlus, Settings, LogOut } from "lucide-react";
import * as Tooltip from "@radix-ui/react-tooltip";

export function Sidebar() {
  const { user, logout } = useAuth();
  const { setProfileDrawerOpen } = useUIStore();

  return (
    <Tooltip.Provider>
      <div className="w-[72px] h-full flex flex-col items-center py-4 bg-[var(--bg-secondary)] border-r border-[var(--border-subtle)] flex-shrink-0 z-10">
        {/* Top items */}
        <div className="flex flex-col items-center gap-6 w-full">
          <Avatar
            src={user?.photoURL}
            fallback={user?.displayName || user?.phoneNumber || "U"}
            size="md"
            onClick={() => setProfileDrawerOpen(true)}
            className="mb-2"
          />

          <Tooltip.Root>
            <Tooltip.Trigger asChild>
              <button className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                <MessageSquarePlus size={24} />
              </button>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content className="px-3 py-1.5 text-sm bg-gray-800 text-white rounded-md shadow-lg" sideOffset={5} side="right">
                New Chat
                <Tooltip.Arrow className="fill-gray-800" />
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        </div>

        {/* Bottom items */}
        <div className="mt-auto flex flex-col items-center gap-6 w-full pb-2">
          <ThemeToggle />

          <Tooltip.Root>
            <Tooltip.Trigger asChild>
              <button className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                <Settings size={24} />
              </button>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content className="px-3 py-1.5 text-sm bg-gray-800 text-white rounded-md shadow-lg" sideOffset={5} side="right">
                Settings
                <Tooltip.Arrow className="fill-gray-800" />
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>

          <Tooltip.Root>
            <Tooltip.Trigger asChild>
              <button 
                onClick={logout}
                className="p-2 text-[var(--text-secondary)] hover:text-[var(--error)] hover:bg-[var(--error-bg)] rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--error)]"
              >
                <LogOut size={24} />
              </button>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content className="px-3 py-1.5 text-sm bg-[var(--error)] text-white rounded-md shadow-lg" sideOffset={5} side="right">
                Logout
                <Tooltip.Arrow className="fill-[var(--error)]" />
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        </div>
      </div>
    </Tooltip.Provider>
  );
}
