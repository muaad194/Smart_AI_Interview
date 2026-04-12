import type { Metadata } from "next";
import { Mona_Sans, Geist } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

const monaSans = Mona_Sans({
  variable: "--font-mona-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Smart AI Interview Coach",
  description: "An AI-powered platform designed to train and prepare students for personal and professional interviews through interactive, real-time feedback.",
  icons: {
    icon: "/logo_orange.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en" className={cn("dark", "font-sans", geist.variable)}
      suppressHydrationWarning
    >
      <body className={`${monaSans.variable} h-full antialiased pattern`} suppressHydrationWarning>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
