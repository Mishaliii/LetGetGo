import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl, WhatsAppLinkOptions } from "../utils/whatsapp";

export interface WhatsAppButtonProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  options: WhatsAppLinkOptions;
  variant?: "primary" | "secondary" | "outline";
  size?: "sm" | "md" | "lg";
  label?: React.ReactNode;
}

export const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({
  options,
  variant = "secondary",
  size = "md",
  label = "WhatsApp Dispatch",
  className,
  ...props
}) => {
  const url = buildWhatsAppUrl(options);

  const baseStyles =
    "inline-flex items-center justify-center font-body font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-monsoon focus-visible:ring-offset-2 focus-visible:ring-offset-paper select-none text-decoration-none max-w-full";

  const variantStyles = {
    primary:
      "bg-laterite text-paper hover:bg-laterite-hover active:bg-[#852514]",
    secondary:
      "bg-monsoon text-paper hover:bg-monsoon-hover active:bg-[#071F17]",
    outline:
      "border border-mist bg-paper text-ink hover:bg-mist/40 active:bg-mist/60"
  };

  const sizeStyles = {
    sm: "px-2.5 sm:px-3 py-1.5 text-xs rounded-sm gap-1.5",
    md: "px-4 sm:px-5 py-2.5 text-sm rounded-sm gap-2",
    lg: "px-5 sm:px-7 py-3 text-sm sm:text-base rounded-sm gap-2 sm:gap-2.5"
  };

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={twMerge(
        clsx(baseStyles, variantStyles[variant], sizeStyles[size], className)
      )}
      {...props}
    >
      <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" aria-hidden="true" />
      <span className="truncate">{label}</span>
    </a>
  );
};

WhatsAppButton.displayName = "WhatsAppButton";
