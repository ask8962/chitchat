"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Edit2, Mail, Phone, UserRound } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useUIStore } from "@/store/uiStore";
import { Avatar } from "./Avatar";

export function ProfileDrawer() {
  const { user } = useAuth();
  const { profileDrawerOpen, setProfileDrawerOpen } = useUIStore();

  return (
    <AnimatePresence>
      {profileDrawerOpen && (
        <motion.aside
          initial={{ x: "-100%", opacity: 0.92 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "-100%", opacity: 0.92 }}
          transition={{ type: "spring", stiffness: 280, damping: 32 }}
          className="absolute inset-0 z-50 flex h-full w-full flex-col border-r border-[var(--border-subtle)] bg-[rgba(11,15,20,0.92)] shadow-[var(--shadow-soft)] backdrop-blur-2xl md:relative md:inset-auto md:z-0 md:w-[340px]"
        >
          <div className="flex h-[78px] items-center gap-4 border-b border-[var(--border-subtle)] px-5">
            <button
              onClick={() => setProfileDrawerOpen(false)}
              className="rounded-lg p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
              aria-label="Close profile"
            >
              <ArrowLeft size={21} />
            </button>
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">Profile</h2>
              <p className="text-xs text-[var(--text-muted)]">Account identity</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            <div className="mb-5 rounded-lg border border-white/10 bg-[var(--glass-strong)] p-5 shadow-[var(--shadow-card)]">
              <div className="flex flex-col items-center text-center">
                <div className="group relative mb-5">
                  <Avatar
                    src={user?.photoURL}
                    fallback={user?.displayName || user?.phoneNumber || "U"}
                    size="xl"
                    className="h-32 w-32 text-4xl"
                  />
                  <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/55 opacity-0 transition-opacity group-hover:opacity-100">
                    <Edit2 size={22} className="text-white" />
                  </div>
                </div>

                <h3 className="max-w-full truncate text-xl font-semibold text-[var(--text-primary)]">
                  {user?.displayName || "ChitChat User"}
                </h3>
                <p className="mt-1 max-w-full truncate text-sm text-[var(--text-secondary)]">
                  {user?.phoneNumber || user?.email || "Signed in"}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-lg border border-white/10 bg-[rgba(255,255,255,0.045)] p-4">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-primary)]">
                  <UserRound size={14} />
                  Name
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate text-base font-medium text-[var(--text-primary)]">
                    {user?.displayName || "Add your name"}
                  </span>
                  <Edit2 size={17} className="flex-shrink-0 text-[var(--text-muted)]" />
                </div>
              </div>

              <div className="rounded-lg border border-white/10 bg-[rgba(255,255,255,0.045)] p-4">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-secondary)]">
                  {user?.phoneNumber ? <Phone size={14} /> : <Mail size={14} />}
                  Contact
                </div>
                <span className="block truncate text-base font-medium text-[var(--text-primary)]">
                  {user?.phoneNumber || user?.email || "Unknown"}
                </span>
              </div>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
