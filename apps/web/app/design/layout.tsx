import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "UI Design System Foundation — LetGetGo",
  description: "Legacy design system foundation and component showcase.",
  robots: {
    index: false,
    follow: false
  }
};

export default function DesignLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
