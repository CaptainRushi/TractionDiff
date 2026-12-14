import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { shadcn } from '@clerk/ui/themes';
import { Bricolage_Grotesque, JetBrains_Mono, Newsreader, Plus_Jakarta_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { ThemeProvider } from '@/components/shared/theme-provider';
import { Toaster } from '@/components/ui/sonner';
import { PaperGrainFilter } from '@/components/brand/paper-grain-filter';
import './globals.css';

// Geometric sans fallback mapped to --font-saans until local saans .woff2 files are provided.
const saansFallback = Plus_Jakarta_Sans({
  variable: '--font-saans',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
});

const bricolageDisplay = Bricolage_Grotesque({
  variable: '--font-bricolage',
  subsets: ['latin'],
  weight: ['500', '600', '700'],
});

const newsreaderSerif = Newsreader({
  variable: '--font-newsreader',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
});

export const metadata: Metadata = {
  title: 'TractionDiff — 12-Block GTM & Competitor Audit',
  description:
    'Paste your GitHub repo or live SaaS URL, or answer 10 product questions. Get a 100-point audit, side-by-side competitor matrix, matched SaaS & creative tools, and live buyer conversations.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const clerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim());
  const content = (
    <ThemeProvider>
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[60] -translate-y-24 rounded-full bg-foreground px-4 py-2.5 text-sm font-semibold text-card focus:translate-y-0 outline-none"
      >
        Skip to content
      </a>
      <PaperGrainFilter />
      {children}
      <Toaster position="bottom-right" />
    </ThemeProvider>
  );

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${saansFallback.variable} ${jetbrainsMono.variable} ${bricolageDisplay.variable} ${newsreaderSerif.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-background text-foreground"
      >
        {clerkConfigured ? (
          <ClerkProvider
            signInUrl="/login"
            signUpUrl="/sign-up"
            afterSignOutUrl="/"
            appearance={{ theme: shadcn }}
          >
            {content}
          </ClerkProvider>
        ) : (
          content
        )}
      </body>
    </html>
  );
}
