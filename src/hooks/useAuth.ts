"use client";

import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";
import useAuthStore from "@/store/authStore";

export function useAuth() {
  const store = useAuthStore(
    useShallow((state) => ({
      user: state.user,
      loading: state.loading,
      initialized: state.initialized,
      error: state.error,
      isAuthenticated: state.isAuthenticated,
      otpSending: state.otpSending,
      otpVerifying: state.otpVerifying,
      otpSent: state.otpSent,
      loginWithGoogle: state.loginWithGoogle,
      sendOtp: state.sendOtp,
      verifyOtp: state.verifyOtp,
      logout: state.logout,
      clearError: state.clearError,
      resetOtpState: state.resetOtpState,
    }))
  );

  const initialize = useAuthStore((state) => state.initialize);

  useEffect(() => {
    const unsubscribe = initialize();
    return unsubscribe;
  }, [initialize]);

  return store;
}
