import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";

import "@/app/globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { AudioProvider } from "@/components/player/AudioProvider";
import { syncUser } from "@/app/actions/user.actions";

export const metadata: Metadata = {
  title: "PulseRoom",
  description: "A full-stack music player built with Next.js 14 App Router.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await syncUser();

  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body className="font-[var(--font-body)]">
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <AudioProvider>{children}</AudioProvider>
            <Toaster richColors closeButton position="top-right" />
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
