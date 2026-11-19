import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { ChevronDown } from "lucide-react";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, hasError = false, disabled, children, ...props }, ref) => {
    return (
      <div className="relative inline-block w-full">
        <select
          ref={ref}
          disabled={disabled}
          aria-invalid={hasError ? "true" : undefined}
          className={twMerge(
            clsx(
              "w-full appearance-none bg-paper text-ink font-body text-sm pl-3.5 pr-10 py-2.5 rounded-sm transition-colors duration-150 outline-none cursor-pointer",
              hasError
                ? "border border-laterite focus:border-laterite focus:ring-1 focus:ring-laterite"
                : "border border-mist focus:border-monsoon focus:ring-1 focus:ring-monsoon",
              disabled && "opacity-50 cursor-not-allowed bg-mist/20",
              className
            )
          )}
          {...props}
        >
          {children}
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink/60">
          <ChevronDown className="w-4 h-4" aria-hidden="true" />
        </span>
      </div>
    );
  }
);

Select.displayName = "Select";
