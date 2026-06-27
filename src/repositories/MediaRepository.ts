import imageCompression from "browser-image-compression";

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

export const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
export const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100MB
export const MAX_DOC_SIZE = 25 * 1024 * 1024; // 25MB

export function validateFile(file: File): { valid: boolean; error?: string; type: 'image' | 'video' | 'file' } {
  if (file.type.startsWith("image/")) {
    if (file.size > MAX_IMAGE_SIZE) return { valid: false, error: "Image exceeds 10MB limit.", type: 'image' };
    return { valid: true, type: 'image' };
  } else if (file.type.startsWith("video/")) {
    if (file.size > MAX_VIDEO_SIZE) return { valid: false, error: "Video exceeds 100MB limit.", type: 'video' };
    return { valid: true, type: 'video' };
  } else {
    // Basic document/file catch-all
    if (file.size > MAX_DOC_SIZE) return { valid: false, error: "Document exceeds 25MB limit.", type: 'file' };
    return { valid: true, type: 'file' };
  }
}

export async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  
  // Exclude gifs from compression as it breaks animation
  if (file.type === "image/gif") return file;

  const options = {
    maxSizeMB: 1,
    maxWidthOrHeight: 1920,
    useWebWorker: true,
  };

  try {
    const compressedBlob = await imageCompression(file, options);
    return new File([compressedBlob], file.name, { type: file.type });
  } catch (error) {
    console.warn("Image compression failed, falling back to original", error);
    return file;
  }
}

export function uploadToCloudinary(
  file: File,
  onProgress: (progress: number) => void,
  onXhrCreated?: (xhr: XMLHttpRequest) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!CLOUD_NAME || !UPLOAD_PRESET) {
      reject(new Error("Cloudinary configuration missing."));
      return;
    }

    const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`;
    const xhr = new XMLHttpRequest();
    
    if (onXhrCreated) {
      onXhrCreated(xhr);
    }

    xhr.open("POST", url, true);
    
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const percent = Math.round((e.loaded / e.total) * 100);
        onProgress(percent);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response = JSON.parse(xhr.responseText);
          resolve(response.secure_url);
        } catch {
          reject(new Error("Invalid response from Cloudinary"));
        }
      } else {
        reject(new Error(`Upload failed with status ${xhr.status}: ${xhr.responseText}`));
      }
    };

    xhr.onerror = () => {
      reject(new Error("Network error during upload"));
    };
    
    xhr.onabort = () => {
      reject(new Error("Upload cancelled"));
    };

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);

    xhr.send(formData);
  });
}
