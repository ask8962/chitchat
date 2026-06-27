"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Edit2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useUIStore } from "@/store/uiStore";
import { Avatar } from "./Avatar";

export function ProfileDrawer() {
  const { user } = useAuth();
  const { profileDrawerOpen, setProfileDrawerOpen } = useUIStore();

  return (
    <AnimatePresence>
      {profileDrawerOpen && (
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: 0 }}
          exit={{ x: "-100%" }}
          transition={{ type: "tween", duration: 0.3 }}
          className="absolute inset-0 z-50 flex flex-col bg-[var(--bg-primary)] w-full h-full md:w-[320px] md:relative md:inset-auto md:z-0 border-r border-[var(--border-subtle)]"
        >
          {/* Header */}
          <div className="flex items-center gap-6 px-6 py-5 bg-[var(--bg-secondary)] text-[var(--text-primary)]">
            <button
              onClick={() => setProfileDrawerOpen(false)}
              className="focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] rounded-full p-1"
            >
              <ArrowLeft size={24} />
            </button>
            <h2 className="text-xl font-semibold">Profile</h2>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto bg-[var(--bg-primary)] p-6 flex flex-col items-center">
            <div className="relative mb-8 group cursor-pointer">
              <Avatar
                src={user?.photoURL}
                fallback={user?.displayName || user?.phoneNumber || "U"}
                size="xl"
                className="w-40 h-40 text-4xl"
              />
              <div className="absolute inset-0 bg-black/50 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Edit2 size={24} className="text-white mb-2" />
                <span className="text-xs text-white uppercase text-center font-medium">
                  Change<br/>Profile Photo
                </span>
              </div>
            </div>

            <div className="w-full bg-[var(--bg-card)] rounded-xl p-4 mb-4 shadow-sm">
              <span className="text-[var(--accent-primary)] text-xs font-semibold uppercase tracking-wider block mb-1">
                Your Name
              </span>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-primary)] font-medium text-lg">
                  {user?.displayName || "Add your name"}
                </span>
                <Edit2 size={18} className="text-[var(--text-muted)] cursor-pointer hover:text-[var(--text-primary)]" />
              </div>
              <p className="text-[var(--text-secondary)] text-xs mt-3 leading-relaxed">
                This is not your username or pin. This name will be visible to your WhatsApp contacts.
              </p>
            </div>

            <div className="w-full bg-[var(--bg-card)] rounded-xl p-4 shadow-sm">
              <span className="text-[var(--accent-primary)] text-xs font-semibold uppercase tracking-wider block mb-1">
                Phone Number
              </span>
              <span className="text-[var(--text-primary)] font-medium text-lg block">
                {user?.phoneNumber || user?.email || "Unknown"}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
