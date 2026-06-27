"use client";

import { ThemeProvider } from "next-themes";
import AuthGuard from "@/components/AuthGuard";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <AuthGuard>{children}</AuthGuard>
    </ThemeProvider>
  );
}
