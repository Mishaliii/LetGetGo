import type { Metadata } from "next";
import { Poppins, Quicksand } from "next/font/google";
import React from "react";
import "./globals.css";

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

export const metadata: Metadata = {
  title: "LetGetGo Admin & Supplier Portal",
  description: "Operations, bookings, fleet, and supplier management for LetGetGo."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${poppins.variable} ${quicksand.variable}`}>
      <body className="min-h-screen bg-white text-ink font-poppins antialiased">
        {children}
      </body>
    </html>
  );
}
