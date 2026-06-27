import { cn } from "@/lib/utils";
import { MessageStatus } from "./MessageStatus";
import type { Message } from "@/types/models";
import type { Timestamp } from "firebase/firestore";
import { memo } from "react";
import { File as FileIcon, X, RotateCcw } from "lucide-react";
import { useUploadStore } from "@/store/uploadStore";
import { processMessageUpload } from "@/lib/uploadManager";
import { useAuth } from "@/hooks/useAuth";
import { motion } from "framer-motion";

interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
}

export const MessageBubble = memo(function MessageBubble({ message, isOwnMessage }: MessageBubbleProps) {
  const { user } = useAuth();
  
  // Use specific selector for the attachments of this message to avoid over-rendering
  const pendingUploads = useUploadStore((state) => 
    state.getUploadsByMessage(message.attachments.map(a => a.id))
  );

  let timeString = "";
  if (message.createdAt) {
    const date = (message.createdAt as Timestamp)?.toDate?.() || new Date();
    timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className={cn(
        "mb-3 flex w-full",
        isOwnMessage ? "justify-end" : "justify-start"
      )}
    >
      <div
        className={cn(
          "relative max-w-[85%] rounded-lg px-4 py-2.5 shadow-[0_12px_30px_rgba(0,0,0,0.18)] md:max-w-[68%]",
          isOwnMessage
            ? "rounded-tr-sm border border-[rgba(49,196,141,0.36)] bg-[linear-gradient(135deg,rgba(49,196,141,0.98),rgba(33,142,110,0.96))] text-[#04110c]"
            : "rounded-tl-sm border border-white/10 bg-[rgba(255,255,255,0.065)] text-[var(--text-primary)] backdrop-blur-xl"
        )}
      >
        {/* Reply Preview placeholder */}
        {message.replyTo && (
          <div className="mb-2 rounded-md border-l-2 border-white/50 bg-black/10 p-2 text-sm">
            <span className="mb-1 block text-xs font-semibold opacity-90">
              Replying to message
            </span>
            <span className="opacity-80 truncate block">
              {message.replyTo.text}
            </span>
          </div>
        )}

        <div className="flex flex-col">
          {/* Attachments rendering */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2">
              {message.attachments.map((attachment) => {
                const pending = pendingUploads.find(p => p.attachmentId === attachment.id);
                const url = attachment.url || pending?.objectUrl;
                
                return (
                  <div key={attachment.id} className="relative min-w-[120px] max-w-full overflow-hidden rounded-lg border border-black/10 bg-black/5">
                    {attachment.type === 'image' && url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={url} alt="Attachment" className="max-h-60 w-auto object-cover rounded-lg" />
                    ) : attachment.type === 'video' && url ? (
                      <video src={url} controls className="max-h-60 w-auto rounded-lg" />
                    ) : (
                      <div className="flex items-center gap-2 rounded-lg bg-black/5 p-3">
                        <FileIcon size={24} className={isOwnMessage ? "text-white" : "text-gray-500"} />
                        <span className="text-sm truncate max-w-[150px]">{attachment.fileName}</span>
                      </div>
                    )}

                    {/* Progress Bar & Actions Overlay */}
                    {pending && pending.status !== "success" && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/50 p-4 backdrop-blur-sm">
                        {pending.status === "uploading" || pending.status === "pending" ? (
                          <>
                            <div className="w-full bg-white/30 rounded-full h-1.5 overflow-hidden">
                              <div 
                                className="bg-white h-full transition-all duration-200" 
                                style={{ width: `${pending.progress}%` }}
                              />
                            </div>
                            <button 
                              onClick={() => {
                                if (pending.xhr) pending.xhr.abort();
                                useUploadStore.getState().updateUpload(attachment.id, { status: "cancelled" });
                              }}
                              className="rounded-lg bg-black/50 p-1.5 text-white backdrop-blur-sm transition-colors hover:bg-black/70"
                            >
                              <X size={16} />
                            </button>
                          </>
                        ) : (pending.status === "error" || pending.status === "cancelled") ? (
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-white text-xs font-semibold">{pending.status === "cancelled" ? "Cancelled" : "Failed"}</span>
                            <button 
                              onClick={() => {
                                if (user) {
                                  // Retry only this attachment
                                  processMessageUpload(message.chatId, message.id, user.uid, [attachment]).catch(console.error);
                                }
                              }}
                              className="rounded-lg bg-black/50 p-1.5 text-white backdrop-blur-sm transition-colors hover:bg-black/70"
                            >
                              <RotateCcw size={16} />
                            </button>
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {message.text && (
            <span className="break-words text-[15px] leading-relaxed">
              {message.isDeleted ? (
                <span className="italic opacity-70">This message was deleted</span>
              ) : (
                message.text
              )}
            </span>
          )}
          
          <div className="mt-1.5 flex items-center justify-end gap-1">
            <span
              className={cn(
                "text-[10px] font-semibold uppercase",
                isOwnMessage ? "text-[#073020]/70" : "text-[var(--text-muted)]"
              )}
            >
              {timeString}
            </span>
            {isOwnMessage && !message.isDeleted && (
              <MessageStatus 
                status={message.status} 
                className={isOwnMessage ? "text-[#073020]/80" : undefined}
              />
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
});
