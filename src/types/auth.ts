import { z } from "zod";
import type { User } from "firebase/auth";

// ─── Interfaces ──────────────────────────────────────────────────────────────

export interface AuthUser {
  uid: string;
  displayName: string | null;
  email: string | null;
  phoneNumber: string | null;
  photoURL: string | null;
}

export interface OtpState {
  verificationId: string | null;
  sending: boolean;
  verifying: boolean;
}

// ─── Zod Schemas ─────────────────────────────────────────────────────────────

export const phoneSchema = z
  .string()
  .regex(/^\+\d{10,15}$/, "Invalid phone number format");

export const otpSchema = z
  .string()
  .regex(/^\d{6}$/, "OTP must be exactly 6 digits");

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Maps a Firebase `User` object to our app-level `AuthUser` interface.
 */
export function mapFirebaseUser(user: User): AuthUser {
  return {
    uid: user.uid,
    displayName: user.displayName,
    email: user.email,
    phoneNumber: user.phoneNumber,
    photoURL: user.photoURL,
  };
}

/**
 * Type-guard: checks whether an unknown error carries a string `code` property.
 */
function hasCode(err: unknown): err is { code: string } {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    typeof (err as Record<string, unknown>).code === "string"
  );
}

/**
 * Translates Firebase AuthError codes into user-friendly messages.
 */
export function getAuthErrorMessage(error: unknown): string {
  if (!hasCode(error)) {
    return "An unexpected error occurred. Please try again.";
  }

  const messages: Record<string, string> = {
    "auth/invalid-phone-number": "Invalid phone number format.",
    "auth/invalid-verification-code": "Invalid OTP. Please try again.",
    "auth/code-expired": "OTP has expired. Please request a new one.",
    "auth/too-many-requests": "Too many attempts. Please try again later.",
    "auth/popup-closed-by-user":
      "Sign-in popup was closed. Please try again.",
    "auth/popup-blocked":
      "Pop-up blocked by browser. Please allow pop-ups.",
    "auth/network-request-failed":
      "Network error. Check your connection.",
    "auth/cancelled-popup-request":
      "Another sign-in popup is already open.",
    "auth/account-exists-with-different-credential":
      "An account already exists with this email.",
  };

  return (
    messages[error.code] ??
    "An unexpected error occurred. Please try again."
  );
}
