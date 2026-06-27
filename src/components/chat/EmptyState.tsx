import { motion } from "framer-motion";
import { MessageSquareOff, MessagesSquare, ShieldCheck, Sparkles } from "lucide-react";

interface EmptyStateProps {
  type: "no-chats" | "no-selection";
}

export function EmptyState({ type }: EmptyStateProps) {
  return (
    <div className="flex h-full w-full select-none flex-col items-center justify-center bg-[rgba(8,10,13,0.5)] p-8 text-center">
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className="flex max-w-lg flex-col items-center"
      >
        {type === "no-selection" ? (
          <>
            <div className="mb-8 flex h-40 w-40 items-center justify-center rounded-lg border border-white/10 bg-[var(--glass-strong)] shadow-[var(--shadow-card)] backdrop-blur-xl">
              <MessagesSquare size={58} className="text-[var(--accent-primary)]" />
            </div>
            <div className="mb-3 flex items-center gap-2 rounded-md border border-white/10 bg-[rgba(255,255,255,0.045)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)]">
              <ShieldCheck size={14} className="text-[var(--accent-primary)]" />
              Synced workspace
            </div>
            <h2 className="mb-4 text-4xl font-semibold tracking-tight text-[var(--text-primary)]">
              ChitChat Web
            </h2>
            <p className="max-w-md text-sm leading-6 text-[var(--text-secondary)]">
              Send and receive messages without keeping your phone online.
              <br />
              Select a chat from the sidebar to start messaging.
            </p>
          </>
        ) : (
          <>
            <div className="mb-6 flex h-28 w-28 items-center justify-center rounded-lg border border-white/10 bg-[var(--glass-strong)] shadow-[var(--shadow-card)]">
              <MessageSquareOff size={42} className="text-[var(--text-muted)]" />
            </div>
            <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent-primary)]">
              <Sparkles size={14} />
              Inbox
            </div>
            <h2 className="mb-2 text-xl font-semibold text-[var(--text-primary)]">
              No chats found
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Start a new conversation to see it here.
            </p>
          </>
        )}
      </motion.div>
    </div>
  );
}
