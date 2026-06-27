"use client";

import { useState, useRef, useEffect } from "react";
import { Paperclip, Smile, Mic, Send, X, File as FileIcon } from "lucide-react";
import * as Tooltip from "@radix-ui/react-tooltip";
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
  const { selectedChatId } = useUIStore();
  const addUpload = useUploadStore(state => state.addUpload);
  const [text, setText] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<{ file: File; objectUrl: string; type: string }[]>([]);
  
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isTypingRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cleanup object URLs and typing on unmount or chat change
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (isTypingRef.current && user && selectedChatId) {
        setTypingStatus(selectedChatId, user.uid, false).catch(console.error);
        isTypingRef.current = false;
      }
      // Revoke preview object URLs
      selectedFiles.forEach(f => URL.revokeObjectURL(f.objectUrl));
    };
  }, [selectedChatId, user, selectedFiles]);

  const handleTyping = (newText: string) => {
    setText(newText);
    if (!user || !selectedChatId) return;

    if (!isTypingRef.current) {
      isTypingRef.current = true;
      setTypingStatus(selectedChatId, user.uid, true).catch(console.error);
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    typingTimeoutRef.current = setTimeout(() => {
      isTypingRef.current = false;
      setTypingStatus(selectedChatId, user.uid, false).catch(console.error);
    }, 2000);
  };

  const handleBlur = () => {
    if (!user || !selectedChatId) return;
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    if (isTypingRef.current) {
      isTypingRef.current = false;
      setTypingStatus(selectedChatId, user.uid, false).catch(console.error);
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
    if ((!text.trim() && selectedFiles.length === 0) || !user || !selectedChatId || !db) return;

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
        senderId: user.uid,
        text: messageText,
        attachments,
        status: "QUEUED",
        replyTo: null,
        readBy: [user.uid],
        deliveredTo: [],
        isEdited: false,
        isDeleted: false,
        deletedAt: null,
        deletedFor: [],
      });

      if (attachments.length > 0) {
        processMessageUpload(selectedChatId, messageId, user.uid, attachments).catch(console.error);
      }

    } catch (err) {
      console.error("Failed to send message:", err);
      // Revoke URLs if failed to create message
      filesToSend.forEach(f => URL.revokeObjectURL(f.objectUrl));
    }
  };

  return (
    <div className="flex flex-col bg-[var(--bg-secondary)] border-t border-[var(--border-subtle)]">
      {/* Pending Attachments Preview Tray */}
      {selectedFiles.length > 0 && (
        <div className="flex gap-3 p-4 overflow-x-auto border-b border-[var(--border-subtle)]">
          {selectedFiles.map((sf, idx) => (
            <div key={idx} className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-card)] flex items-center justify-center group">
              {sf.type === 'image' ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={sf.objectUrl} alt="Preview" className="w-full h-full object-cover" />
              ) : sf.type === 'video' ? (
                <video src={sf.objectUrl} className="w-full h-full object-cover" />
              ) : (
                <FileIcon size={32} className="text-[var(--text-secondary)]" />
              )}
              <button 
                onClick={() => removeFile(idx)}
                className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity focus:outline-none"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      <Tooltip.Provider>
        <div className="flex items-center gap-2 px-4 py-3">
          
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
              <button className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors rounded-full focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                <Smile size={24} />
              </button>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content className="px-3 py-1.5 text-sm bg-gray-800 text-white rounded-md shadow-lg" sideOffset={5}>
                Emojis available soon.
                <Tooltip.Arrow className="fill-gray-800" />
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>

          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors rounded-full focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
          >
            <Paperclip size={24} />
          </button>

          <div className="flex-1 flex items-center bg-[var(--bg-card)] rounded-xl pr-2 border border-transparent focus-within:border-[var(--accent-primary)] transition-colors">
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
              className="w-full bg-transparent text-[var(--text-primary)] placeholder-[var(--text-muted)] px-4 py-2.5 outline-none"
            />
          </div>

          {(text.trim() || selectedFiles.length > 0) ? (
            <button 
              onClick={handleSend}
              className="p-2 text-[var(--accent-primary)] hover:bg-[var(--bg-card-hover)] transition-colors rounded-full focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            >
              <Send size={24} className="ml-1" />
            </button>
          ) : (
            <Tooltip.Root>
              <Tooltip.Trigger asChild>
                <button className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors rounded-full focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                  <Mic size={24} />
                </button>
              </Tooltip.Trigger>
              <Tooltip.Portal>
                <Tooltip.Content className="px-3 py-1.5 text-sm bg-gray-800 text-white rounded-md shadow-lg" sideOffset={5}>
                  Voice notes available soon.
                  <Tooltip.Arrow className="fill-gray-800" />
                </Tooltip.Content>
              </Tooltip.Portal>
            </Tooltip.Root>
          )}

        </div>
      </Tooltip.Provider>
    </div>
  );
}
