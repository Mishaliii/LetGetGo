import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface NavigationProps extends React.HTMLAttributes<HTMLElement> {
  brandName?: string;
  links?: Array<{ label: string; href: string }>;
  action?: React.ReactNode;
}

export const Navigation: React.FC<NavigationProps> = ({
  brandName = "LetGetGo",
  links = [
    { label: "Flights", href: "/#flights" },
    { label: "Stays", href: "/#stays" },
    { label: "Transfers", href: "/#transfers" },
    { label: "Destinations", href: "/destinations" }
  ],
  action,
  className,
  ...props
}) => {
  return (
    <header
      className={twMerge(
        clsx(
          "w-full bg-white border-b border-line px-4 sm:px-6 md:px-8 py-3.5 sticky top-0 z-40 shadow-xs",
          className
        )
      )}
      {...props}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <a href="/" className="group flex items-center gap-2 text-navy hover:opacity-90 transition-opacity shrink-0">
          <img
            src="/images/logo.png"
            alt={brandName}
            className="h-8 sm:h-9 w-auto object-contain"
          />
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-poppins font-medium text-ink">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="hover:text-navy transition-colors tracking-normal"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {action ? <div className="flex items-center gap-2 shrink-0">{action}</div> : null}
      </div>
    </header>
  );
};

Navigation.displayName = "Navigation";
