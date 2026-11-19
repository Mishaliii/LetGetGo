import type { Metadata } from "next";
import { Fraunces, Inter, Noto_Sans_Malayalam } from "next/font/google";
import React from "react";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display"
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-body"
});

const notoMalayalam = Noto_Sans_Malayalam({
  subsets: ["malayalam"],
  display: "swap",
  variable: "--font-malayalam"
});

export const metadata: Metadata = {
  title: "LetGetGo — Kerala-first Travel Platform",
  description: "AI-planned trips, fixed-price transfers, and authentic Kerala journeys."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} ${notoMalayalam.variable}`}
    >
      <body className="min-h-screen bg-paper text-ink font-body antialiased">
        {children}
      </body>
    </html>
  );
}
