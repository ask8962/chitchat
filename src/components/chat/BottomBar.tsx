"use client";

import { useState, useRef, useEffect } from "react";
import { Paperclip, Smile, Mic, Send, X, File as FileIcon } from "lucide-react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useUIStore } from "@/store/uiStore";
import { useUploadStore } from "@/store/uploadStore";
import { sendMessage } from "@/repositories/MessageRepository";
import { setTypingStatus } from "@/repositories/TypingRepository";
import { validateFile } from "@/repositories/MediaRepository";
import { processMessageUpload } from "@/lib/uploadManager";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Chat, Attachment } from "@/types/models";

export function BottomBar() {
  const { user } = useAuth();
  const userId = user?.uid ?? null;
  const { selectedChatId } = useUIStore();
  const addUpload = useUploadStore(state => state.addUpload);
  const [text, setText] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<{ file: File; objectUrl: string; type: string }[]>([]);
  
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isTypingRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const selectedFilesRef = useRef(selectedFiles);

  useEffect(() => {
    selectedFilesRef.current = selectedFiles;
  }, [selectedFiles]);

  // Cleanup typing on unmount or chat/user change
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (isTypingRef.current && userId && selectedChatId) {
        setTypingStatus(selectedChatId, userId, false).catch(console.error);
        isTypingRef.current = false;
      }
    };
  }, [selectedChatId, userId]);

  // Revoke preview object URLs that are still owned by this component on unmount.
  useEffect(() => {
    return () => {
      selectedFilesRef.current.forEach(f => URL.revokeObjectURL(f.objectUrl));
    };
  }, []);

  const handleTyping = (newText: string) => {
    setText(newText);
    if (!userId || !selectedChatId) return;

    if (!isTypingRef.current) {
      isTypingRef.current = true;
      setTypingStatus(selectedChatId, userId, true).catch(console.error);
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    typingTimeoutRef.current = setTimeout(() => {
      isTypingRef.current = false;
      setTypingStatus(selectedChatId, userId, false).catch(console.error);
    }, 2000);
  };

  const handleBlur = () => {
    if (!userId || !selectedChatId) return;
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    if (isTypingRef.current) {
      isTypingRef.current = false;
      setTypingStatus(selectedChatId, userId, false).catch(console.error);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    
    const newFiles = Array.from(e.target.files).map(file => {
      const validation = validateFile(file);
      if (!validation.valid) {
        alert(validation.error); // In production, use a toast
        return null;
      }
      return {
        file,
        objectUrl: URL.createObjectURL(file),
        type: validation.type,
      };
    }).filter(Boolean) as { file: File; objectUrl: string; type: string }[];

    setSelectedFiles(prev => [...prev, ...newFiles]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFile = (index: number) => {
    URL.revokeObjectURL(selectedFiles[index].objectUrl);
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSend = async () => {
    if ((!text.trim() && selectedFiles.length === 0) || !userId || !selectedChatId || !db) return;

    const messageText = text.trim();
    const filesToSend = [...selectedFiles];
    
    setText(""); 
    setSelectedFiles([]); 
    handleBlur(); 

    try {
      const chatSnap = await getDoc(doc(db, "chats", selectedChatId));
      if (!chatSnap.exists()) return;
      const chat = chatSnap.data() as Chat;
      
      const attachments: Attachment[] = filesToSend.map((f) => {
        const id = crypto.randomUUID();
        // Add to global upload store
        addUpload({
          attachmentId: id,
          file: f.file,
          objectUrl: f.objectUrl, // Transfer ownership of object URL to store
          progress: 0,
          status: "pending"
        });
        
        return {
          id,
          type: f.type,
          url: null,
          mimeType: f.file.type,
          fileName: f.file.name,
          size: f.file.size
        };
      });

      const messageId = await sendMessage(selectedChatId, chat.participantUids, {
        chatId: selectedChatId,
        senderId: userId,
        text: messageText,
        attachments,
        status: "QUEUED",
        replyTo: null,
        readBy: [userId],
        deliveredTo: [],
        isEdited: false,
        isDeleted: false,
        deletedAt: null,
        deletedFor: [],
      });

      if (attachments.length > 0) {
        processMessageUpload(selectedChatId, messageId, userId, attachments).catch(console.error);
      }

    } catch (err) {
      console.error("Failed to send message:", err);
      // Revoke URLs if failed to create message
      filesToSend.forEach(f => URL.revokeObjectURL(f.objectUrl));
    }
  };

  return (
    <footer className="flex flex-col border-t border-[var(--border-subtle)] bg-[rgba(13,17,22,0.82)] backdrop-blur-2xl">
      {/* Pending Attachments Preview Tray */}
      <AnimatePresence>
        {selectedFiles.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-[var(--border-subtle)]"
          >
            <div className="flex gap-3 overflow-x-auto p-4">
              {selectedFiles.map((sf, idx) => (
                <div key={idx} className="group relative flex h-20 w-20 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-[var(--bg-card)]">
                  {sf.type === "image" ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={sf.objectUrl} alt="Preview" className="h-full w-full object-cover" />
                  ) : sf.type === "video" ? (
                    <video src={sf.objectUrl} className="h-full w-full object-cover" />
                  ) : (
                    <FileIcon size={32} className="text-[var(--text-secondary)]" />
                  )}
                  <button
                    onClick={() => removeFile(idx)}
                    className="absolute right-1 top-1 rounded-lg bg-black/60 p-1 text-white opacity-0 transition-opacity hover:bg-black/75 focus:outline-none group-hover:opacity-100"
                    aria-label="Remove attachment"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Tooltip.Provider>
        <div className="flex items-center gap-2 px-4 py-3 md:px-5 md:py-4">
          
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            multiple 
            onChange={handleFileSelect}
            accept="image/*,video/*,.pdf,.doc,.docx,.txt"
          />

          <Tooltip.Root>
            <Tooltip.Trigger asChild>
              <button className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                <Smile size={21} />
              </button>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content className="rounded-md border border-white/10 bg-[var(--bg-elevated)] px-3 py-1.5 text-sm text-white shadow-lg" sideOffset={6}>
                Emoji
                <Tooltip.Arrow className="fill-[var(--bg-elevated)]" />
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>

          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            aria-label="Attach file"
          >
            <Paperclip size={21} />
          </button>

          <div className="flex flex-1 items-center rounded-lg border border-white/10 bg-[rgba(255,255,255,0.055)] pr-2 transition-colors focus-within:border-[rgba(49,196,141,0.6)] focus-within:bg-[rgba(255,255,255,0.075)]">
            <input
              type="text"
              placeholder="Type a message"
              value={text}
              onChange={(e) => handleTyping(e.target.value)}
              onBlur={handleBlur}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              className="w-full bg-transparent px-4 py-3 text-[15px] text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
            />
          </div>

          {(text.trim() || selectedFiles.length > 0) ? (
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={handleSend}
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-primary)] text-[#04110c] shadow-[0_12px_28px_rgba(49,196,141,0.24)] transition-colors hover:bg-[var(--accent-primary-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
              aria-label="Send message"
            >
              <Send size={20} className="ml-0.5" />
            </motion.button>
          ) : (
            <Tooltip.Root>
              <Tooltip.Trigger asChild>
                <button className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                  <Mic size={21} />
                </button>
              </Tooltip.Trigger>
              <Tooltip.Portal>
                <Tooltip.Content className="rounded-md border border-white/10 bg-[var(--bg-elevated)] px-3 py-1.5 text-sm text-white shadow-lg" sideOffset={6}>
                  Voice
                  <Tooltip.Arrow className="fill-[var(--bg-elevated)]" />
                </Tooltip.Content>
              </Tooltip.Portal>
            </Tooltip.Root>
          )}

        </div>
      </Tooltip.Provider>
    </footer>
  );
}
