import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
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
      "inline-flex items-center justify-center font-body font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-monsoon focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:opacity-50 disabled:cursor-not-allowed select-none";

    const variantStyles = {
      primary:
        "bg-laterite text-paper hover:bg-laterite-hover active:bg-[#852514]",
      secondary:
        "bg-monsoon text-paper hover:bg-monsoon-hover active:bg-[#071F17]",
      outline:
        "border border-mist bg-transparent text-ink hover:bg-mist/40 active:bg-mist/60",
      ghost:
        "bg-transparent text-ink hover:bg-mist/30 active:bg-mist/50"
    };

    const sizeStyles = {
      sm: "px-3 py-1.5 text-xs rounded-sm gap-1.5",
      md: "px-5 py-2.5 text-sm rounded-sm gap-2",
      lg: "px-7 py-3.5 text-base rounded-sm gap-2.5"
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
