import { cn } from "@/lib/utils";
import { MessageStatus } from "./MessageStatus";
import type { Message } from "@/types/models";
import type { Timestamp } from "firebase/firestore";
import { memo } from "react";
import { File as FileIcon, X, RotateCcw } from "lucide-react";
import { useUploadStore } from "@/store/uploadStore";
import { processMessageUpload } from "@/lib/uploadManager";
import { useAuth } from "@/hooks/useAuth";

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
    <div
      className={cn(
        "flex w-full mb-3",
        isOwnMessage ? "justify-end" : "justify-start"
      )}
    >
      <div
        className={cn(
          "max-w-[85%] md:max-w-[70%] rounded-2xl px-4 py-2 relative shadow-sm",
          isOwnMessage
            ? "bg-[var(--accent-primary)] text-white rounded-tr-sm"
            : "bg-[var(--bg-card)] text-[var(--text-primary)] rounded-tl-sm border border-[var(--border-subtle)]"
        )}
      >
        {/* Reply Preview placeholder */}
        {message.replyTo && (
          <div className="mb-2 p-2 bg-black/10 rounded-lg text-sm border-l-4 border-white/50">
            <span className="font-semibold text-xs block mb-1 opacity-90">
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
                  <div key={attachment.id} className="relative rounded-lg overflow-hidden border border-black/10 bg-black/5 min-w-[120px] max-w-full">
                    {attachment.type === 'image' && url ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={url} alt="Attachment" className="max-h-60 w-auto object-cover rounded-lg" />
                    ) : attachment.type === 'video' && url ? (
                      <video src={url} controls className="max-h-60 w-auto rounded-lg" />
                    ) : (
                      <div className="flex items-center gap-2 p-3 bg-black/5 rounded-lg">
                        <FileIcon size={24} className={isOwnMessage ? "text-white" : "text-gray-500"} />
                        <span className="text-sm truncate max-w-[150px]">{attachment.fileName}</span>
                      </div>
                    )}

                    {/* Progress Bar & Actions Overlay */}
                    {pending && pending.status !== "success" && (
                      <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center gap-2 p-4">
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
                              className="bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5 backdrop-blur-sm transition-colors"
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
                              className="bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5 backdrop-blur-sm transition-colors"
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
            <span className="text-[15px] leading-relaxed break-words">
              {message.isDeleted ? (
                <span className="italic opacity-70">This message was deleted</span>
              ) : (
                message.text
              )}
            </span>
          )}
          
          <div className="flex items-center justify-end gap-1 mt-1">
            <span
              className={cn(
                "text-[10px] uppercase font-medium",
                isOwnMessage ? "text-white/70" : "text-[var(--text-muted)]"
              )}
            >
              {timeString}
            </span>
            {isOwnMessage && !message.isDeleted && (
              <MessageStatus 
                status={message.status} 
                className={isOwnMessage ? "text-white/80" : undefined}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
});
