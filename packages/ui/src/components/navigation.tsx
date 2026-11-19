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
    { label: "Transfers", href: "/#transfers" },
    { label: "Destinations", href: "/kerala" },
    { label: "Trip Space", href: "/#space" }
  ],
  action,
  className,
  ...props
}) => {
  return (
    <header
      className={twMerge(
        clsx(
          "w-full bg-paper border-b border-mist px-4 sm:px-6 md:px-12 py-3.5 md:py-5 sticky top-0 z-40",
          className
        )
      )}
      {...props}
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
        <a href="/" className="group flex items-baseline gap-1.5 sm:gap-2 text-ink hover:text-monsoon transition-colors flex-shrink-0">
          <span className="font-display text-xl sm:text-2xl md:text-3xl font-normal tracking-tight">
            {brandName}
          </span>
          <span className="text-[10px] sm:text-xs uppercase tracking-widest text-monsoon font-semibold font-body">
            Kerala
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-8 text-sm font-body text-ink/80">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="hover:text-monsoon transition-colors tracking-wide"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {action ? <div className="flex items-center gap-2 flex-shrink-0">{action}</div> : null}
      </div>
    </header>
  );
};

Navigation.displayName = "Navigation";
