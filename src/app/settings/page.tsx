"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Bell,
  MonitorSmartphone,
  Palette,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Sidebar } from "@/components/chat/Sidebar";
import { Avatar } from "@/components/chat/Avatar";
import { ThemeToggle } from "@/components/chat/ThemeToggle";
import { useAuth } from "@/hooks/useAuth";

const settingGroups = [
  {
    icon: ShieldCheck,
    label: "Privacy",
    value: "End-to-end secure",
    accent: "text-[var(--accent-primary)]",
  },
  {
    icon: Bell,
    label: "Notifications",
    value: "Foreground alerts",
    accent: "text-[var(--accent-warm)]",
  },
  {
    icon: MonitorSmartphone,
    label: "Devices",
    value: "Web session active",
    accent: "text-[var(--accent-secondary)]",
  },
];

export default function SettingsPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[var(--bg-primary)]">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[var(--border-subtle)] border-t-[var(--accent-primary)]" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <main className="h-screen w-screen overflow-hidden bg-[var(--bg-primary)] p-3 text-[var(--text-primary)]">
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.995 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="flex h-full w-full overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--glass-surface)] shadow-[var(--shadow-soft)] backdrop-blur-2xl"
      >
        <Sidebar />

        <section className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-[78px] items-center justify-between border-b border-[var(--border-subtle)] bg-[rgba(13,17,22,0.78)] px-5 backdrop-blur-2xl">
            <div className="flex min-w-0 items-center gap-3">
              <Link
                href="/"
                className="rounded-lg p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                aria-label="Back to chats"
              >
                <ArrowLeft size={21} />
              </Link>
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-primary)]">
                  Preferences
                </span>
                <h1 className="text-xl font-semibold">Settings</h1>
              </div>
            </div>
            <ThemeToggle />
          </header>

          <div className="flex-1 overflow-y-auto px-5 py-6">
            <div className="mx-auto grid w-full max-w-5xl gap-5 lg:grid-cols-[320px_1fr]">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05, duration: 0.32 }}
                className="rounded-lg border border-white/10 bg-[var(--glass-strong)] p-5 shadow-[var(--shadow-card)]"
              >
                <div className="flex flex-col items-center text-center">
                  <Avatar
                    src={user.photoURL}
                    fallback={user.displayName || user.phoneNumber || "U"}
                    size="xl"
                    className="mb-5 h-28 w-28 text-3xl"
                  />
                  <h2 className="max-w-full truncate text-xl font-semibold">
                    {user.displayName || "ChitChat User"}
                  </h2>
                  <p className="mt-1 max-w-full truncate text-sm text-[var(--text-secondary)]">
                    {user.phoneNumber || user.email || "Signed in"}
                  </p>
                </div>
              </motion.div>

              <div className="grid gap-5">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08, duration: 0.32 }}
                  className="rounded-lg border border-white/10 bg-[rgba(255,255,255,0.045)] p-5"
                >
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[rgba(49,196,141,0.12)] text-[var(--accent-primary)]">
                      <Palette size={20} />
                    </div>
                    <div>
                      <h2 className="font-semibold">Appearance</h2>
                      <p className="text-sm text-[var(--text-secondary)]">Dark workspace theme</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[rgba(0,0,0,0.16)] px-4 py-3">
                    <span className="text-sm font-medium text-[var(--text-primary)]">Theme</span>
                    <ThemeToggle />
                  </div>
                </motion.div>

                <div className="grid gap-3 md:grid-cols-3">
                  {settingGroups.map((item, index) => {
                    const Icon = item.icon;

                    return (
                      <motion.div
                        key={item.label}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 + index * 0.04, duration: 0.32 }}
                        className="rounded-lg border border-white/10 bg-[rgba(255,255,255,0.045)] p-4"
                      >
                        <Icon size={20} className={item.accent} />
                        <h3 className="mt-4 text-sm font-semibold text-[var(--text-primary)]">
                          {item.label}
                        </h3>
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">
                          {item.value}
                        </p>
                      </motion.div>
                    );
                  })}
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.22, duration: 0.32 }}
                  className="rounded-lg border border-white/10 bg-[rgba(255,255,255,0.045)] p-5"
                >
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[rgba(107,183,255,0.12)] text-[var(--accent-secondary)]">
                      <UserRound size={20} />
                    </div>
                    <div>
                      <h2 className="font-semibold">Account</h2>
                      <p className="text-sm text-[var(--text-secondary)]">Profile details used across chats</p>
                    </div>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-lg border border-white/10 bg-[rgba(0,0,0,0.16)] p-4">
                      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                        Name
                      </span>
                      <p className="mt-2 truncate font-medium">{user.displayName || "Not set"}</p>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-[rgba(0,0,0,0.16)] p-4">
                      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                        Contact
                      </span>
                      <p className="mt-2 truncate font-medium">{user.phoneNumber || user.email || "Unknown"}</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>
      </motion.div>
    </main>
  );
}
