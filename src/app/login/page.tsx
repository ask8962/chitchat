"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { z } from "zod";
import type { RecaptchaVerifier as RecaptchaVerifierType } from "firebase/auth";

import { useAuth } from "@/hooks/useAuth";
import { setupRecaptcha } from "@/repositories/AuthRepository";

/* ------------------------------------------------------------------ */
/*  Schemas                                                           */
/* ------------------------------------------------------------------ */

const COUNTRY_CODES = [
  { code: "+91", country: "IN", label: "India" },
  { code: "+1", country: "US", label: "United States" },
  { code: "+44", country: "GB", label: "United Kingdom" },
  { code: "+61", country: "AU", label: "Australia" },
  { code: "+81", country: "JP", label: "Japan" },
  { code: "+86", country: "CN", label: "China" },
  { code: "+971", country: "AE", label: "UAE" },
  { code: "+65", country: "SG", label: "Singapore" },
  { code: "+49", country: "DE", label: "Germany" },
  { code: "+33", country: "FR", label: "France" },
];

const phoneFormSchema = z.object({
  phoneNumber: z
    .string()
    .min(6, "Enter a valid phone number")
    .max(15, "Phone number too long")
    .regex(/^\d+$/, "Only digits allowed"),
});

const otpFormSchema = z.object({
  otp: z
    .string()
    .length(6, "OTP must be 6 digits")
    .regex(/^\d{6}$/, "OTP must be 6 digits"),
});

type PhoneFormData = z.infer<typeof phoneFormSchema>;
type OtpFormData = z.infer<typeof otpFormSchema>;

/* ------------------------------------------------------------------ */
/*  Animations                                                        */
/* ------------------------------------------------------------------ */

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const formVariants = {
  initial: { opacity: 0, x: 20 },
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.35, ease: "easeOut" as const },
  },
  exit: {
    opacity: 0,
    x: -20,
    transition: { duration: 0.25, ease: "easeIn" as const },
  },
};

const errorVariants = {
  initial: { opacity: 0, y: -10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.25 } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
} as const;

/* ------------------------------------------------------------------ */
/*  Component                                                         */
/* ------------------------------------------------------------------ */

export default function LoginPage() {
  /* ---- auth state ---- */
  const {
    error,
    otpSending,
    otpVerifying,
    otpSent,
    loginWithGoogle,
    sendOtp,
    verifyOtp,
    clearError,
    resetOtpState,
    loading,
  } = useAuth();

  /* ---- local state ---- */
  const [countryCode, setCountryCode] = useState("+91");
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const recaptchaVerifierRef = useRef<RecaptchaVerifierType | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  /* ---- forms ---- */
  const phoneForm = useForm<PhoneFormData>({
    resolver: zodResolver(phoneFormSchema),
    defaultValues: { phoneNumber: "" },
  });

  const otpForm = useForm<OtpFormData>({
    resolver: zodResolver(otpFormSchema),
    defaultValues: { otp: "" },
  });

  /* ---- close dropdown on outside click ---- */
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setShowCountryDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ---- clear auth error on form-state change ---- */
  useEffect(() => {
    clearError();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otpSent]);

  /* ---- handlers ---- */
  const handleSendOtp = useCallback(
    async (data: PhoneFormData) => {
      const fullPhone = `${countryCode}${data.phoneNumber}`;
      try {
        if (recaptchaVerifierRef.current) {
          recaptchaVerifierRef.current.clear();
          recaptchaVerifierRef.current = null;
        }
        const verifier = setupRecaptcha("recaptcha-container");
        recaptchaVerifierRef.current = verifier;
        await sendOtp(fullPhone, verifier);
      } catch {
        // Error is handled by the store
      }
    },
    [countryCode, sendOtp],
  );

  const handleVerifyOtp = useCallback(
    async (data: OtpFormData) => {
      await verifyOtp(data.otp);
    },
    [verifyOtp],
  );

  const handleGoogleSignIn = useCallback(async () => {
    await loginWithGoogle();
  }, [loginWithGoogle]);

  const handleChangeNumber = useCallback(() => {
    resetOtpState();
    otpForm.reset();
  }, [resetOtpState, otpForm]);

  /* ================================================================ */
  /*  RENDER                                                          */
  /* ================================================================ */

  return (
    <main
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        padding: "1.5rem",
        backgroundColor: "var(--bg-primary)",
        background:
          "radial-gradient(ellipse at 50% 0%, rgba(108,99,255,0.08) 0%, transparent 60%), var(--bg-primary)",
      }}
    >
      {/* ---- Card ---- */}
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        style={{
          width: "100%",
          maxWidth: 420,
          backgroundColor: "rgba(22, 22, 42, 0.85)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          borderRadius: 16,
          border: "1px solid var(--border-subtle)",
          padding: "2.5rem 2rem",
          boxShadow:
            "0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px rgba(108,99,255,0.06)",
        }}
      >
        {/* ---- Branding ---- */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginBottom: "1.75rem",
          }}
        >
          <svg
            width="44"
            height="44"
            viewBox="0 0 24 24"
            fill="none"
            style={{ marginBottom: "0.75rem" }}
          >
            <path
              d="M12 2C6.48 2 2 6.03 2 10.94c0 2.78 1.44 5.28 3.75 6.93V22l3.59-1.97c.86.24 1.74.36 2.66.36 5.52 0 10-4.03 10-8.94S17.52 2 12 2z"
              fill="#6c63ff"
            />
            <circle cx="8" cy="11" r="1.5" fill="white" />
            <circle cx="12" cy="11" r="1.5" fill="white" />
            <circle cx="16" cy="11" r="1.5" fill="white" />
          </svg>

          <h1
            style={{
              fontSize: "1.75rem",
              fontWeight: 700,
              color: "var(--text-primary)",
              letterSpacing: "-0.02em",
            }}
          >
            ChitChat
          </h1>

          <p
            style={{
              marginTop: "0.35rem",
              fontSize: "0.9rem",
              color: "var(--text-secondary)",
            }}
          >
            Sign in to continue
          </p>
        </div>

        {/* ---- Error banner ---- */}
        <AnimatePresence>
          {error && (
            <motion.div
              key="error"
              variants={errorVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.5rem",
                backgroundColor: "var(--error-bg)",
                border: "1px solid rgba(255,107,107,0.3)",
                color: "var(--error)",
                padding: "0.75rem 1rem",
                borderRadius: 10,
                fontSize: "0.8125rem",
                marginBottom: "1.25rem",
                lineHeight: 1.4,
              }}
            >
              <span style={{ flex: 1 }}>{error}</span>
              <button
                type="button"
                onClick={clearError}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--error)",
                  cursor: "pointer",
                  fontSize: "1.1rem",
                  lineHeight: 1,
                  padding: "0 0.25rem",
                  flexShrink: 0,
                }}
                aria-label="Dismiss error"
              >
                ✕
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ---- Google Sign-In ---- */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleGoogleSignIn}
          disabled={loading || otpSending || otpVerifying}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.625rem",
            width: "100%",
            padding: "0.75rem 1.5rem",
            borderRadius: 12,
            border: "none",
            backgroundColor: "#ffffff",
            color: "#333",
            fontSize: "0.9375rem",
            fontWeight: 600,
            cursor:
              loading || otpSending || otpVerifying
                ? "not-allowed"
                : "pointer",
            opacity: loading || otpSending || otpVerifying ? 0.6 : 1,
            transition: "opacity 0.2s ease",
          }}
        >
          <svg width="20" height="20" viewBox="0 0 48 48">
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
          </svg>
          Continue with Google
        </motion.button>

        {/* ---- Divider ---- */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            margin: "1.5rem 0",
          }}
        >
          <div
            style={{
              flex: 1,
              height: 1,
              backgroundColor: "var(--border-subtle)",
            }}
          />
          <span
            style={{
              fontSize: "0.75rem",
              color: "var(--text-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              fontWeight: 500,
            }}
          >
            or
          </span>
          <div
            style={{
              flex: 1,
              height: 1,
              backgroundColor: "var(--border-subtle)",
            }}
          />
        </div>

        {/* ---- Phone / OTP forms ---- */}
        <AnimatePresence mode="wait">
          {!otpSent ? (
            /* ---------- PHONE NUMBER FORM ---------- */
            <motion.form
              key="phone-form"
              variants={formVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              // eslint-disable-next-line react-hooks/refs
              onSubmit={phoneForm.handleSubmit(handleSendOtp)}
              style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
            >
              {/* country code + phone input row */}
              <div style={{ display: "flex", gap: "0.5rem" }}>
                {/* country selector */}
                <div
                  ref={dropdownRef}
                  style={{ position: "relative", flexShrink: 0 }}
                >
                  <button
                    type="button"
                    onClick={() => setShowCountryDropdown((p) => !p)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      height: "100%",
                      padding: "0.75rem 0.75rem",
                      borderRadius: 10,
                      border: "1px solid var(--border-subtle)",
                      backgroundColor: "var(--bg-tertiary)",
                      color: "var(--text-primary)",
                      fontSize: "0.9375rem",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      transition: "border-color 0.2s ease",
                    }}
                  >
                    <span style={{ fontSize: "0.8rem" }}>
                      {
                        COUNTRY_CODES.find((c) => c.code === countryCode)
                          ?.country
                      }
                    </span>
                    <span>{countryCode}</span>
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      style={{
                        transform: showCountryDropdown
                          ? "rotate(180deg)"
                          : "rotate(0deg)",
                        transition: "transform 0.2s ease",
                      }}
                    >
                      <path
                        d="M3 4.5L6 7.5L9 4.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>

                  {/* dropdown */}
                  {showCountryDropdown && (
                    <div
                      style={{
                        position: "absolute",
                        top: "calc(100% + 4px)",
                        left: 0,
                        zIndex: 50,
                        width: 220,
                        maxHeight: 240,
                        overflowY: "auto",
                        backgroundColor: "var(--bg-card)",
                        border: "1px solid var(--border-subtle)",
                        borderRadius: 10,
                        boxShadow: "0 12px 32px rgba(0,0,0,0.4)",
                        padding: "0.25rem",
                      }}
                    >
                      {COUNTRY_CODES.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            setCountryCode(c.code);
                            setShowCountryDropdown(false);
                          }}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            width: "100%",
                            padding: "0.6rem 0.75rem",
                            borderRadius: 8,
                            border: "none",
                            backgroundColor:
                              c.code === countryCode
                                ? "var(--bg-card-hover)"
                                : "transparent",
                            color: "var(--text-primary)",
                            fontSize: "0.8125rem",
                            cursor: "pointer",
                            transition: "background-color 0.15s ease",
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.backgroundColor =
                              "var(--bg-card-hover)")
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.backgroundColor =
                              c.code === countryCode
                                ? "var(--bg-card-hover)"
                                : "transparent")
                          }
                        >
                          <span>
                            {c.country} — {c.label}
                          </span>
                          <span style={{ color: "var(--text-secondary)" }}>
                            {c.code}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* phone input */}
                <input
                  {...phoneForm.register("phoneNumber")}
                  type="tel"
                  inputMode="numeric"
                  placeholder="Phone number"
                  autoComplete="tel"
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: "0.75rem 1rem",
                    borderRadius: 10,
                    border: `1px solid ${
                      phoneForm.formState.errors.phoneNumber
                        ? "var(--error)"
                        : "var(--border-subtle)"
                    }`,
                    backgroundColor: "var(--bg-tertiary)",
                    color: "var(--text-primary)",
                    fontSize: "0.9375rem",
                    outline: "none",
                    transition: "border-color 0.2s ease",
                  }}
                  onFocus={(e) =>
                    (e.currentTarget.style.borderColor =
                      "var(--border-focused)")
                  }
                  onBlur={(e) =>
                    (e.currentTarget.style.borderColor =
                      phoneForm.formState.errors.phoneNumber
                        ? "var(--error)"
                        : "var(--border-subtle)")
                  }
                />
              </div>

              {/* phone validation error */}
              {phoneForm.formState.errors.phoneNumber && (
                <p
                  style={{
                    color: "var(--error)",
                    fontSize: "0.75rem",
                    marginTop: "-0.5rem",
                  }}
                >
                  {phoneForm.formState.errors.phoneNumber.message}
                </p>
              )}

              {/* send OTP button */}
              <motion.button
                type="submit"
                whileHover={{ scale: otpSending ? 1 : 1.02 }}
                whileTap={{ scale: otpSending ? 1 : 0.98 }}
                disabled={otpSending}
                style={{
                  width: "100%",
                  padding: "0.75rem 1.5rem",
                  borderRadius: 10,
                  border: "none",
                  backgroundColor: "var(--accent-primary)",
                  color: "#fff",
                  fontSize: "0.9375rem",
                  fontWeight: 600,
                  cursor: otpSending ? "not-allowed" : "pointer",
                  opacity: otpSending ? 0.6 : 1,
                  transition: "background-color 0.2s ease, opacity 0.2s ease",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.5rem",
                }}
              >
                {otpSending ? (
                  <>
                    <span
                      style={{
                        display: "inline-block",
                        width: 16,
                        height: 16,
                        border: "2px solid rgba(255,255,255,0.3)",
                        borderTopColor: "#fff",
                        borderRadius: "50%",
                        animation: "spin 0.7s linear infinite",
                      }}
                    />
                    Sending OTP…
                  </>
                ) : (
                  "Send OTP"
                )}
              </motion.button>
            </motion.form>
          ) : (
            /* ---------- OTP VERIFICATION FORM ---------- */
            <motion.form
              key="otp-form"
              variants={formVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              onSubmit={otpForm.handleSubmit(handleVerifyOtp)}
              style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
            >
              <p
                style={{
                  fontSize: "0.8125rem",
                  color: "var(--text-secondary)",
                  lineHeight: 1.5,
                  textAlign: "center",
                }}
              >
                We sent a 6-digit code to{" "}
                <span
                  style={{
                    color: "var(--text-primary)",
                    fontWeight: 600,
                  }}
                >
                  {countryCode}
                  {phoneForm.getValues("phoneNumber")}
                </span>
              </p>

              {/* OTP input */}
              <input
                {...otpForm.register("otp")}
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter 6-digit OTP"
                autoComplete="one-time-code"
                autoFocus
                style={{
                  width: "100%",
                  padding: "0.75rem 1rem",
                  borderRadius: 10,
                  border: `1px solid ${
                    otpForm.formState.errors.otp
                      ? "var(--error)"
                      : "var(--border-subtle)"
                  }`,
                  backgroundColor: "var(--bg-tertiary)",
                  color: "var(--text-primary)",
                  fontSize: "1.25rem",
                  fontWeight: 600,
                  letterSpacing: "0.3em",
                  textAlign: "center",
                  outline: "none",
                  transition: "border-color 0.2s ease",
                }}
                onFocus={(e) =>
                  (e.currentTarget.style.borderColor = "var(--border-focused)")
                }
                onBlur={(e) =>
                  (e.currentTarget.style.borderColor = otpForm.formState.errors
                    .otp
                    ? "var(--error)"
                    : "var(--border-subtle)")
                }
              />

              {/* OTP validation error */}
              {otpForm.formState.errors.otp && (
                <p
                  style={{
                    color: "var(--error)",
                    fontSize: "0.75rem",
                    marginTop: "-0.5rem",
                    textAlign: "center",
                  }}
                >
                  {otpForm.formState.errors.otp.message}
                </p>
              )}

              {/* verify button */}
              <motion.button
                type="submit"
                whileHover={{ scale: otpVerifying ? 1 : 1.02 }}
                whileTap={{ scale: otpVerifying ? 1 : 0.98 }}
                disabled={otpVerifying}
                style={{
                  width: "100%",
                  padding: "0.75rem 1.5rem",
                  borderRadius: 10,
                  border: "none",
                  backgroundColor: "var(--accent-primary)",
                  color: "#fff",
                  fontSize: "0.9375rem",
                  fontWeight: 600,
                  cursor: otpVerifying ? "not-allowed" : "pointer",
                  opacity: otpVerifying ? 0.6 : 1,
                  transition: "background-color 0.2s ease, opacity 0.2s ease",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.5rem",
                }}
              >
                {otpVerifying ? (
                  <>
                    <span
                      style={{
                        display: "inline-block",
                        width: 16,
                        height: 16,
                        border: "2px solid rgba(255,255,255,0.3)",
                        borderTopColor: "#fff",
                        borderRadius: "50%",
                        animation: "spin 0.7s linear infinite",
                      }}
                    />
                    Verifying…
                  </>
                ) : (
                  "Verify OTP"
                )}
              </motion.button>

              {/* secondary actions */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginTop: "0.25rem",
                }}
              >
                <button
                  type="button"
                  onClick={handleChangeNumber}
                  disabled={otpVerifying}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--text-secondary)",
                    fontSize: "0.8125rem",
                    cursor: otpVerifying ? "not-allowed" : "pointer",
                    textDecoration: "underline",
                    textDecorationColor: "transparent",
                    transition: "text-decoration-color 0.2s ease",
                    opacity: otpVerifying ? 0.5 : 1,
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.textDecorationColor =
                      "var(--text-secondary)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.textDecorationColor = "transparent")
                  }
                >
                  ← Change number
                </button>

                <button
                  type="button"
                  onClick={() => phoneForm.handleSubmit(handleSendOtp)()}
                  disabled={otpSending || otpVerifying}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--accent-primary)",
                    fontSize: "0.8125rem",
                    fontWeight: 500,
                    cursor:
                      otpSending || otpVerifying ? "not-allowed" : "pointer",
                    opacity: otpSending || otpVerifying ? 0.5 : 1,
                    transition: "opacity 0.2s ease",
                  }}
                >
                  {otpSending ? "Sending…" : "Resend OTP"}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* ---- Footer ---- */}
        <p
          style={{
            marginTop: "1.75rem",
            textAlign: "center",
            fontSize: "0.6875rem",
            color: "var(--text-muted)",
            lineHeight: 1.6,
          }}
        >
          By continuing, you agree to our{" "}
          <span
            style={{
              color: "var(--text-secondary)",
              textDecoration: "underline",
              cursor: "pointer",
            }}
          >
            Terms of Service
          </span>{" "}
          and{" "}
          <span
            style={{
              color: "var(--text-secondary)",
              textDecoration: "underline",
              cursor: "pointer",
            }}
          >
            Privacy Policy
          </span>
        </p>
      </motion.div>

      {/* ---- reCAPTCHA container (invisible) ---- */}
      <div id="recaptcha-container" />

      {/* ---- Global spinner keyframes ---- */}
      <style>
        {`@keyframes spin { to { transform: rotate(360deg); } }`}
      </style>
    </main>
  );
}
