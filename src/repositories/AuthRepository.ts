import { auth } from "@/lib/firebase";
import {
  GoogleAuthProvider,
  signInWithPopup,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  onAuthStateChanged,
  signOut,
  type User,
  type ConfirmationResult,
} from "firebase/auth";

/**
 * Sign in with Google via popup.
 */
export async function signInWithGoogle(): Promise<User> {
  if (!auth) {
    throw new Error("Firebase Auth is not initialized. Check configuration.");
  }
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

/**
 * Create an invisible reCAPTCHA verifier bound to the given DOM element.
 */
export function setupRecaptcha(elementId: string): RecaptchaVerifier {
  if (!auth) {
    throw new Error("Firebase Auth is not initialized. Check configuration.");
  }
  return new RecaptchaVerifier(auth, elementId, { size: "invisible" });
}

/**
 * Send an OTP to the given phone number.
 */
export function sendPhoneOtp(
  phoneNumber: string,
  recaptchaVerifier: RecaptchaVerifier
): Promise<ConfirmationResult> {
  if (!auth) {
    throw new Error("Firebase Auth is not initialized. Check configuration.");
  }
  return signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier);
}

/**
 * Verify the OTP entered by the user.
 */
export async function verifyPhoneOtp(
  confirmationResult: ConfirmationResult,
  otp: string
): Promise<User> {
  const result = await confirmationResult.confirm(otp);
  return result.user;
}

/**
 * Sign the current user out.
 */
export function logOut(): Promise<void> {
  if (!auth) return Promise.resolve();
  return signOut(auth);
}

/**
 * Subscribe to auth-state changes. Returns an unsubscribe function.
 */
export function observeAuthState(
  callback: (user: User | null) => void
): () => void {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

/**
 * Return the currently signed-in user (or null).
 */
export function getCurrentUser(): User | null {
  if (!auth) return null;
  return auth.currentUser;
}
