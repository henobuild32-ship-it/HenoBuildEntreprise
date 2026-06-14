import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "HenoBuild — Sovereign Technology & Automation",
  description: "HenoBuild: Orchestrating the Next Era of Automation and Hardware Engineering. Founded by Henock Aduma Omokoko.",
  keywords: ["HenoBuild", "Automation", "Hardware Engineering", "DRC", "Henock Aduma Omokoko", "AI", "Cyber-Physical Systems"],
  authors: [{ name: "Henock Aduma Omokoko" }],
  icons: {
    icon: "/henobuild-logo.png",
  },
  openGraph: {
    title: "HenoBuild — Sovereign Technology & Automation",
    description: "Orchestrating the Next Era of Automation and Hardware Engineering",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground overflow-x-hidden`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
