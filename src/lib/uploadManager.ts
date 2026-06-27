import { useUploadStore } from "@/store/uploadStore";
import { uploadToCloudinary, compressImage } from "@/repositories/MediaRepository";
import { updateAttachmentUrls, updateMessageStatus } from "@/repositories/MessageRepository";
import type { Attachment } from "@/types/models";

export async function processMessageUpload(
  chatId: string,
  messageId: string,
  userId: string,
  attachments: Attachment[]
) {
  const store = useUploadStore.getState();
  
  // 1. Mark as UPLOADING
  await updateMessageStatus(chatId, messageId, "UPLOADING", userId);

  let allSuccess = true;
  const updatedAttachments = [...attachments];

  // 2. Upload sequentially as per requirements
  for (let i = 0; i < updatedAttachments.length; i++) {
    const attachment = updatedAttachments[i];
    const pending = store.uploads[attachment.id];
    
    if (!pending || pending.status === "cancelled") {
      allSuccess = false;
      continue;
    }

    if (attachment.url) {
      // Already uploaded
      continue;
    }

    store.updateUpload(attachment.id, { status: "uploading", progress: 0 });

    try {
      // Compress if image
      const fileToUpload = await compressImage(pending.file);

      // Upload
      const secureUrl = await uploadToCloudinary(
        fileToUpload,
        (progress) => store.updateUpload(attachment.id, { progress }),
        (xhr) => store.updateUpload(attachment.id, { xhr })
      );

      // Success
      updatedAttachments[i] = { ...attachment, url: secureUrl };
      store.updateUpload(attachment.id, { status: "success", progress: 100 });
      
      // We don't remove it from store immediately so the UI can gracefully transition,
      // but we will clean up objectUrls later.
      if (pending.objectUrl) {
        URL.revokeObjectURL(pending.objectUrl);
        store.updateUpload(attachment.id, { objectUrl: "" });
      }

    } catch (err: unknown) {
      const error = err as Error;
      if (error.message === "Upload cancelled") {
        store.updateUpload(attachment.id, { status: "cancelled" });
      } else {
        console.error("Upload failed:", error);
        store.updateUpload(attachment.id, { status: "error" });
      }
      allSuccess = false;
    }
  }

  // 3. Update Firestore with URLs
  await updateAttachmentUrls(chatId, messageId, updatedAttachments);

  // 4. Update Message Status
  const anyCancelled = updatedAttachments.some(a => store.uploads[a.id]?.status === "cancelled");
  
  if (allSuccess) {
    await updateMessageStatus(chatId, messageId, "SENT", userId);
    // Cleanup store for successful uploads
    updatedAttachments.forEach(a => store.removeUpload(a.id));
  } else if (anyCancelled) {
    await updateMessageStatus(chatId, messageId, "CANCELLED", userId);
  } else {
    await updateMessageStatus(chatId, messageId, "FAILED", userId);
  }
}
