import React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "info" | "navy" | "red";
}

export function Badge({
  children,
  className = "",
  variant = "default",
  ...props
}: BadgeProps) {
  const variantStyles = {
    default: "bg-line/60 text-ink border border-line",
    success: "bg-emerald-50 text-emerald-800 border border-emerald-200",
    warning: "bg-amber-50 text-amber-800 border border-amber-200",
    info: "bg-sky-50 text-sky-800 border border-sky-200",
    navy: "bg-navy/10 text-navy border border-navy/20",
    red: "bg-red/10 text-red border border-red/20"
  }[variant];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium uppercase tracking-wide select-none ${variantStyles} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
