import type { Timestamp, FieldValue } from "firebase/firestore";

export interface DeviceToken {
  token: string;
  platform: string;
  browser: string;
  createdAt: Timestamp | FieldValue;
  updatedAt: Timestamp | FieldValue;
  lastSeen: Timestamp | FieldValue;
}

export interface Attachment {
  id: string;
  type: string; // e.g., 'image' | 'video' | 'file' | 'audio'
  url: string | null; // null while uploading
  mimeType: string;
  fileName: string;
  size: number;
  width?: number;
  height?: number;
  duration?: number;
  thumbnailUrl?: string;
  uploadedAt?: Timestamp | FieldValue | null;
}

export interface User {
  uid: string;
  displayName: string | null;
  email: string | null;
  phoneNumber: string | null;
  photoURL: string | null;
  online: boolean;
  activeChatId?: string | null;
  lastSeen: Timestamp | FieldValue; // Timestamp or FieldValue
  createdAt: Timestamp | FieldValue;
  updatedAt: Timestamp | FieldValue;
}

export interface ChatParticipant {
  uid: string;
  role: "admin" | "member";
  joinedAt: Timestamp | FieldValue;
}

export interface LastMessage {
  id: string;
  text: string;
  senderId: string;
  type: string;
  createdAt: Timestamp | FieldValue;
}

export interface Chat {
  id: string;
  participants: ChatParticipant[];
  participantUids: string[];
  lastMessage: LastMessage | null;
  unreadCounts: Record<string, number>;
  type: "direct" | "group";
  name: string | null;
  avatarUrl: string | null;
  createdAt: Timestamp | FieldValue;
  updatedAt: Timestamp | FieldValue;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  attachments: Attachment[];
  status: "QUEUED" | "UPLOADING" | "SENT" | "DELIVERED" | "READ" | "FAILED" | "CANCELLED";
  replyTo: {
    messageId: string;
    senderId: string;
    text: string;
  } | null;
  readBy: string[]; // array of UIDs
  deliveredTo: string[]; // array of UIDs
  isEdited: boolean;
  isDeleted: boolean;
  deletedAt: Timestamp | FieldValue | null;
  deletedFor: string[]; // UIDs of users who deleted the message for themselves
  createdAt: Timestamp | FieldValue;
  updatedAt: Timestamp | FieldValue;
}

export interface TypingStatus {
  chatId: string;
  userId: string;
  isTyping: boolean;
  updatedAt: Timestamp | FieldValue;
}
