import { motion } from "framer-motion";
import { MessageSquareOff, MessagesSquare } from "lucide-react";

interface EmptyStateProps {
  type: "no-chats" | "no-selection";
}

export function EmptyState({ type }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full w-full bg-[var(--bg-primary)] p-8 text-center select-none">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center"
      >
        {type === "no-selection" ? (
          <>
            <div className="w-48 h-48 mb-8 flex items-center justify-center rounded-full bg-[var(--bg-card)]">
              <MessagesSquare size={64} className="text-[var(--accent-primary)] opacity-80" />
            </div>
            <h2 className="text-3xl font-light text-[var(--text-primary)] mb-4">
              ChitChat Web
            </h2>
            <p className="text-[var(--text-secondary)] text-sm max-w-md leading-relaxed">
              Send and receive messages without keeping your phone online.
              <br />
              Select a chat from the sidebar to start messaging.
            </p>
          </>
        ) : (
          <>
            <div className="w-32 h-32 mb-6 flex items-center justify-center rounded-full bg-[var(--bg-card)]">
              <MessageSquareOff size={48} className="text-[var(--text-muted)]" />
            </div>
            <h2 className="text-xl font-medium text-[var(--text-primary)] mb-2">
              No chats found
            </h2>
            <p className="text-[var(--text-secondary)] text-sm">
              Start a new conversation to see it here.
            </p>
          </>
        )}
      </motion.div>
    </div>
  );
}
