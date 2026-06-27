"use client";

import { useAuth } from "@/hooks/useAuth";
import { useUIStore } from "@/store/uiStore";
import { Avatar } from "./Avatar";
import { ThemeToggle } from "./ThemeToggle";
import { LogOut, MessageCircle, MessageSquarePlus, Settings } from "lucide-react";
import * as Tooltip from "@radix-ui/react-tooltip";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const { user, logout } = useAuth();
  const { setProfileDrawerOpen } = useUIStore();
  const pathname = usePathname();
  const isSettings = pathname === "/settings";

  return (
    <Tooltip.Provider>
      <aside className="z-10 flex h-full w-[76px] flex-shrink-0 flex-col items-center border-r border-[var(--border-subtle)] bg-[rgba(10,14,18,0.78)] px-3 py-4 backdrop-blur-2xl">
        <Link
          href="/"
          className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-[var(--glass-strong)] text-[var(--accent-primary)] shadow-[var(--shadow-card)] transition-colors hover:border-[rgba(49,196,141,0.35)]"
          aria-label="Chats"
        >
          <MessageCircle size={22} />
        </Link>

        <div className="flex w-full flex-col items-center gap-4">
          <Avatar
            src={user?.photoURL}
            fallback={user?.displayName || user?.phoneNumber || "U"}
            size="md"
            onClick={() => setProfileDrawerOpen(true)}
            className="mb-1"
          />

          <Tooltip.Root>
            <Tooltip.Trigger asChild>
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                className="flex h-11 w-11 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                aria-label="New chat"
              >
                <MessageSquarePlus size={21} />
              </motion.button>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content
                className="rounded-md border border-white/10 bg-[var(--bg-elevated)] px-3 py-1.5 text-sm text-white shadow-lg"
                sideOffset={8}
                side="right"
              >
                New Chat
                <Tooltip.Arrow className="fill-[var(--bg-elevated)]" />
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        </div>

        <div className="mt-auto flex w-full flex-col items-center gap-4 pb-1">
          <ThemeToggle />

          <Tooltip.Root>
            <Tooltip.Trigger asChild>
              <Link
                href="/settings"
                className={cn(
                  "flex h-11 w-11 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]",
                  isSettings && "bg-[var(--bg-card-hover)] text-[var(--accent-primary)]"
                )}
                aria-label="Settings"
              >
                <Settings size={21} />
              </Link>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content
                className="rounded-md border border-white/10 bg-[var(--bg-elevated)] px-3 py-1.5 text-sm text-white shadow-lg"
                sideOffset={8}
                side="right"
              >
                Settings
                <Tooltip.Arrow className="fill-[var(--bg-elevated)]" />
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>

          <Tooltip.Root>
            <Tooltip.Trigger asChild>
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={logout}
                className="flex h-11 w-11 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--error-bg)] hover:text-[var(--error)] focus:outline-none focus:ring-2 focus:ring-[var(--error)]"
                aria-label="Logout"
              >
                <LogOut size={21} />
              </motion.button>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content
                className="rounded-md bg-[var(--error)] px-3 py-1.5 text-sm text-white shadow-lg"
                sideOffset={8}
                side="right"
              >
                Logout
                <Tooltip.Arrow className="fill-[var(--error)]" />
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        </div>
      </aside>
    </Tooltip.Provider>
  );
}
