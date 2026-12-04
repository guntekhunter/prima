import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from "./component/reusable/Sidebar";
import MobileInstallPrompt from "./component/reusable/MobileInstallPrompt";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Prima Decoration",
  description: "Pengelola keuangan prima decorations",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Prima Decoration",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col text-gray-500">
        <Sidebar>{children}</Sidebar>
        <MobileInstallPrompt />
      </body>
    </html>
  );
}
