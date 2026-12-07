import type { Metadata } from "next";
import { Poppins, Quicksand, Noto_Sans_Malayalam } from "next/font/google";
import React from "react";
import "./globals.css";
import { RouteHistoryRecorder } from "../components/recent-view-tracker";
import { ChatWidget } from "../components/chat-widget";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-poppins"
});

const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  variable: "--font-quicksand"
});

const notoMalayalam = Noto_Sans_Malayalam({
  subsets: ["malayalam"],
  weight: ["400", "600"],
  display: "swap",
  variable: "--font-malayalam"
});

export const metadata: Metadata = {
  title: "LetGetGo — Kerala-first Travel Platform",
  description: "Flights, Stays, Transfers, and authentic Kerala journeys."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${quicksand.variable} ${notoMalayalam.variable}`}
    >
      <body className="min-h-screen bg-white text-ink font-poppins antialiased">
        <RouteHistoryRecorder />
        {children}
        <ChatWidget />
      </body>
    </html>
  );
}
