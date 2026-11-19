import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, hasError = false, disabled, ...props }, ref) => {
    return (
      <input
        ref={ref}
        disabled={disabled}
        aria-invalid={hasError ? "true" : undefined}
        className={twMerge(
          clsx(
            "w-full bg-paper text-ink font-body text-sm px-3.5 py-2.5 rounded-sm transition-colors duration-150 placeholder:text-ink/40 outline-none",
            hasError
              ? "border border-laterite focus:border-laterite focus:ring-1 focus:ring-laterite"
              : "border border-mist focus:border-monsoon focus:ring-1 focus:ring-monsoon",
            disabled && "opacity-50 cursor-not-allowed bg-mist/20",
            className
          )
        )}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";
