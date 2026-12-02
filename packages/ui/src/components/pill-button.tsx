import React from "react";
import { Loader2 } from "lucide-react";

export interface PillButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "gradient" | "red" | "blue" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export function PillButton({
  children,
  className = "",
  variant = "gradient",
  size = "md",
  isLoading = false,
  disabled,
  ...props
}: PillButtonProps) {
  const sizeStyles = {
    sm: "px-4 py-1.5 text-xs font-medium",
    // Requirement 8: White text on #0d6efd must be 16px or larger and weight 500 or more
    md: variant === "blue" ? "px-6 py-2.5 text-base font-medium" : "px-6 py-2.5 text-sm font-medium",
    lg: "px-8 py-3.5 text-base font-semibold"
  }[size];

  const effectiveVariant = variant === "primary" ? "gradient" : variant;

  const variantStyles = {
    gradient:
      "bg-gradient-brand text-white shadow-sm hover:opacity-95 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2",
    red: "bg-red text-white hover:bg-red-hover active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-red focus-visible:ring-offset-2",
    blue: "bg-blue text-white text-base font-medium hover:bg-blue-hover active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2",
    outline:
      "bg-white border border-navy text-navy hover:bg-navy/5 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2",
    ghost:
      "bg-transparent text-navy hover:bg-navy/5 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
  }[effectiveVariant];

  return (
    <button
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 rounded-full transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none ${sizeStyles} ${variantStyles} ${className}`}
      {...props}
    >
      {isLoading && (
        <Loader2
          className="w-4 h-4 animate-spin motion-reduce:hidden shrink-0"
          aria-hidden="true"
        />
      )}
      <span>{children}</span>
    </button>
  );
}
