import React from "react";

export interface GradientBandProps {
  children?: React.ReactNode;
  className?: string;
  height?: "sm" | "md" | "lg";
}

export function GradientBand({
  children,
  className = "",
  height = "md"
}: GradientBandProps) {
  const heightStyles = {
    sm: "py-3 px-4",
    md: "py-6 px-6 sm:px-8",
    lg: "py-10 px-6 sm:px-12"
  }[height];

  return (
    <div
      className={`w-full bg-gradient-brand text-white shadow-md ${heightStyles} ${className}`}
    >
      {children}
    </div>
  );
}
