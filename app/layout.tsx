import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TractionDiff — Code-grounded positioning and live buyer radar",
  description:
    "Connect a repo or paste your SaaS URL. Get a plain-English positioning rewrite, channel guardrails and live buyer complaints from this week.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider>
          <a
            href="#main-content"
            className="fixed left-4 top-4 z-[60] -translate-y-24 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground focus:translate-y-0 focus-visible:ring-4 focus-visible:ring-ring outline-none"
          >
            Skip to content
          </a>
          {children}
          <Toaster position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
