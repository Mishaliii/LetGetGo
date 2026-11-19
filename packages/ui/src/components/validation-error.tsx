import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { AlertCircle } from "lucide-react";

export interface ValidationErrorProps extends React.HTMLAttributes<HTMLParagraphElement> {
  message?: string;
}

export const ValidationError: React.FC<ValidationErrorProps> = ({
  message,
  className,
  children,
  ...props
}) => {
  const content = message || children;
  if (!content) return null;

  return (
    <p
      role="alert"
      aria-live="polite"
      className={twMerge(
        clsx(
          "flex items-center gap-1.5 text-xs text-laterite font-body mt-1.5 leading-normal",
          className
        )
      )}
      {...props}
    >
      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
      <span>{content}</span>
    </p>
  );
};

ValidationError.displayName = "ValidationError";
