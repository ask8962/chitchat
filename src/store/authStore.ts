"use client";

import { create } from "zustand";
import {
  observeAuthState,
  signInWithGoogle,
  sendPhoneOtp,
  verifyPhoneOtp,
  logOut,
} from "@/repositories/AuthRepository";
import {
  type AuthUser,
  mapFirebaseUser,
  getAuthErrorMessage,
} from "@/types/auth";
import type { RecaptchaVerifier, ConfirmationResult } from "firebase/auth";

// ─── Store interface ─────────────────────────────────────────────────────────

interface AuthStore {
  user: AuthUser | null;
  loading: boolean;
  initialized: boolean;
  isAuthenticated: boolean;
  error: string | null;
  confirmationResult: ConfirmationResult | null;
  otpSending: boolean;
  otpVerifying: boolean;
  otpSent: boolean;

  initialize: () => () => void;
  loginWithGoogle: () => Promise<void>;
  sendOtp: (
    phoneNumber: string,
    recaptchaVerifier: RecaptchaVerifier
  ) => Promise<void>;
  verifyOtp: (otp: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  resetOtpState: () => void;
}

// ─── Store implementation ────────────────────────────────────────────────────

const useAuthStore = create<AuthStore>((set, get) => ({
  // ── Initial state ────────────────────────────────────────────────────────
  user: null,
  loading: true,
  initialized: false,
  isAuthenticated: false,
  error: null,
  confirmationResult: null,
  otpSending: false,
  otpVerifying: false,
  otpSent: false,

  // ── Actions ──────────────────────────────────────────────────────────────

  initialize: () => {
    const unsubscribe = observeAuthState((firebaseUser) => {
      set({
        user: firebaseUser ? mapFirebaseUser(firebaseUser) : null,
        isAuthenticated: !!firebaseUser,
        initialized: true,
        loading: false,
      });
    });
    return unsubscribe;
  },

  loginWithGoogle: async () => {
    set({ loading: true, error: null });
    try {
      await signInWithGoogle();
    } catch (error) {
      set({ error: getAuthErrorMessage(error) });
    } finally {
      set({ loading: false });
    }
  },

  sendOtp: async (phoneNumber, recaptchaVerifier) => {
    set({ otpSending: true, error: null });
    try {
      const confirmationResult = await sendPhoneOtp(
        phoneNumber,
        recaptchaVerifier
      );
      set({ confirmationResult, otpSent: true });
    } catch (error) {
      set({ error: getAuthErrorMessage(error) });
    } finally {
      set({ otpSending: false });
    }
  },

  verifyOtp: async (otp) => {
    set({ otpVerifying: true, error: null });

    const confirmationResult = get().confirmationResult;
    if (!confirmationResult) {
      set({
        error: "No OTP request found. Please send OTP first.",
        otpVerifying: false,
      });
      return;
    }

    try {
      await verifyPhoneOtp(confirmationResult, otp);
    } catch (error) {
      set({ error: getAuthErrorMessage(error) });
    } finally {
      set({ otpVerifying: false });
    }
  },

  logout: async () => {
    set({ loading: true, error: null });
    try {
      await logOut();
    } catch (error) {
      set({ error: getAuthErrorMessage(error) });
    } finally {
      set({ loading: false });
    }
  },

  clearError: () => set({ error: null }),

  resetOtpState: () =>
    set({
      confirmationResult: null,
      otpSending: false,
      otpVerifying: false,
      otpSent: false,
    }),
}));

export default useAuthStore;
