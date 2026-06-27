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

type AuthSubscriptionState = {
  unsubscribe: (() => void) | null;
  consumers: number;
  sequence: number;
};

const globalAuth = globalThis as typeof globalThis & {
  __chitchatAuthSubscription?: AuthSubscriptionState;
  __chitchatAuthStore?: ReturnType<typeof createAuthStore>;
};

function createAuthStore() {
  return create<AuthStore>((set, get) => {
    const authSubscription =
      globalAuth.__chitchatAuthSubscription ??
      (globalAuth.__chitchatAuthSubscription = {
        unsubscribe: null,
        consumers: 0,
        sequence: 0,
      });

    return {
      user: null,
      loading: true,
      initialized: false,
      isAuthenticated: false,
      error: null,
      confirmationResult: null,
      otpSending: false,
      otpVerifying: false,
      otpSent: false,

      initialize: () => {
        authSubscription.consumers += 1;

        if (!authSubscription.unsubscribe) {
          authSubscription.unsubscribe = observeAuthState(async (firebaseUser) => {
            const sequence = ++authSubscription.sequence;

            if (!firebaseUser) {
              set({
                user: null,
                isAuthenticated: false,
                initialized: true,
                loading: false,
              });
              return;
            }

            try {
              const { createOrUpdateProfile } = await import(
                "@/repositories/UserRepository"
              );
              await createOrUpdateProfile(firebaseUser.uid, {
                displayName: firebaseUser.displayName || null,
                email: firebaseUser.email || null,
                phoneNumber: firebaseUser.phoneNumber || null,
                photoURL: firebaseUser.photoURL || null,
              });

              if (sequence !== authSubscription.sequence) return;

              set({
                user: mapFirebaseUser(firebaseUser),
                isAuthenticated: true,
                initialized: true,
                loading: false,
              });
            } catch (error) {
              if (sequence !== authSubscription.sequence) return;

              console.error("Failed to create or update profile:", error);
              set({
                user: null,
                isAuthenticated: false,
                initialized: true,
                loading: false,
                error: "Failed to load user profile. Please try again.",
              });
            }
          });
        }

        let cleanedUp = false;
        return () => {
          if (cleanedUp) return;
          cleanedUp = true;

          authSubscription.consumers = Math.max(0, authSubscription.consumers - 1);
          if (authSubscription.consumers === 0 && authSubscription.unsubscribe) {
            authSubscription.sequence += 1;
            authSubscription.unsubscribe();
            authSubscription.unsubscribe = null;
          }
        };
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
    };
  });
}

const useAuthStore =
  globalAuth.__chitchatAuthStore ??
  (globalAuth.__chitchatAuthStore = createAuthStore());

export default useAuthStore;
