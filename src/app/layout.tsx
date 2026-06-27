import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ChitChat",
  description: "A production-grade messaging application",
};

import { Providers } from "@/app/providers";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
