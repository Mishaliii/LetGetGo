import React from "react";

export interface OutlinedPillProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

export function OutlinedPill({
  children,
  className = "",
  active = false,
  ...props
}: OutlinedPillProps) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors border select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 ${
        active
          ? "bg-navy text-white border-navy shadow-sm"
          : "bg-white text-ink border-line hover:border-navy hover:text-navy"
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
