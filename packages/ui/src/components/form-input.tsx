import React from "react";
import { AlertCircle } from "lucide-react";

export interface FormInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export function FormInput({
  label,
  helperText,
  error,
  leftIcon,
  rightIcon,
  id,
  className = "",
  disabled,
  ...props
}: FormInputProps) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  return (
    <div className="w-full space-y-1.5 text-left">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold uppercase tracking-wider text-ink"
        >
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {leftIcon && (
          <div className="absolute left-3.5 text-muted pointer-events-none flex items-center justify-center">
            {leftIcon}
          </div>
        )}

        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error
              ? `${inputId}-error`
              : helperText
              ? `${inputId}-helper`
              : undefined
          }
          className={`w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 transition-colors focus:outline-none focus:ring-2 disabled:bg-line/30 disabled:cursor-not-allowed ${
            leftIcon ? "pl-10" : ""
          } ${rightIcon ? "pr-10" : ""} ${
            error
              ? "border-red focus:border-red focus:ring-red/20"
              : "border-line focus:border-navy focus:ring-navy/20"
          } ${className}`}
          {...props}
        />

        {rightIcon && !error && (
          <div className="absolute right-3.5 text-muted pointer-events-none flex items-center justify-center">
            {rightIcon}
          </div>
        )}

        {error && (
          <div className="absolute right-3.5 text-red pointer-events-none flex items-center justify-center">
            <AlertCircle className="w-4 h-4" aria-hidden="true" />
          </div>
        )}
      </div>

      {error ? (
        <p id={`${inputId}-error`} className="text-xs text-red font-medium flex items-center gap-1">
          {error}
        </p>
      ) : helperText ? (
        <p id={`${inputId}-helper`} className="text-xs text-muted">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
