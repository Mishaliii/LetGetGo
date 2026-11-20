import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "gradient" | "blue";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-poppins font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none rounded-full cursor-pointer";

    const variantStyles = {
      primary:
        "bg-red text-white hover:bg-red-hover active:scale-[0.98]",
      gradient:
        "bg-gradient-brand text-white shadow-xs hover:opacity-95 active:scale-[0.98]",
      blue:
        "bg-blue text-white text-base font-medium hover:bg-blue-hover active:scale-[0.98]",
      secondary:
        "bg-navy text-white hover:bg-navy/90 active:scale-[0.98]",
      outline:
        "border border-navy bg-transparent text-navy hover:bg-navy/5 active:scale-[0.98]",
      ghost:
        "bg-transparent text-navy hover:bg-navy/5 active:scale-[0.98]"
    };

    const sizeStyles = {
      sm: "px-4 py-1.5 text-xs gap-1.5",
      md: variant === "blue" ? "px-6 py-2.5 text-base gap-2" : "px-6 py-2.5 text-sm gap-2",
      lg: "px-8 py-3.5 text-base font-semibold gap-2.5"
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={twMerge(
          clsx(baseStyles, variantStyles[variant], sizeStyles[size], className)
        )}
        {...props}
      >
        {isLoading ? (
          <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
