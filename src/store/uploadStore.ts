import { create } from "zustand";

export interface PendingUpload {
  attachmentId: string;
  file: File;
  objectUrl: string;
  progress: number; // 0 to 100
  status: "pending" | "uploading" | "success" | "error" | "cancelled";
  xhr?: XMLHttpRequest;
}

interface UploadStore {
  uploads: Record<string, PendingUpload>; // Keyed by attachmentId
  addUpload: (upload: PendingUpload) => void;
  updateUpload: (attachmentId: string, updates: Partial<PendingUpload>) => void;
  removeUpload: (attachmentId: string) => void;
  getUploadsByMessage: (attachmentIds: string[]) => PendingUpload[];
}

export const useUploadStore = create<UploadStore>((set, get) => ({
  uploads: {},
  
  addUpload: (upload) => 
    set((state) => ({
      uploads: { ...state.uploads, [upload.attachmentId]: upload }
    })),

  updateUpload: (attachmentId, updates) =>
    set((state) => {
      const existing = state.uploads[attachmentId];
      if (!existing) return state;
      return {
        uploads: {
          ...state.uploads,
          [attachmentId]: { ...existing, ...updates }
        }
      };
    }),

  removeUpload: (attachmentId) =>
    set((state) => {
      const newUploads = { ...state.uploads };
      const upload = newUploads[attachmentId];
      if (upload && upload.objectUrl) {
        URL.revokeObjectURL(upload.objectUrl);
      }
      delete newUploads[attachmentId];
      return { uploads: newUploads };
    }),

  getUploadsByMessage: (attachmentIds) => {
    const { uploads } = get();
    return attachmentIds
      .map(id => uploads[id])
      .filter(Boolean);
  }
}));
