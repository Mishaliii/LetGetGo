import React from "react";
import { Logo } from "./logo";

export interface BrandHeaderProps {
  title: string;
  subtitle?: string;
  className?: string;
}

export const BrandHeader: React.FC<BrandHeaderProps> = ({
  title,
  subtitle,
  className = ""
}) => {
  return (
    <header className={`py-5 px-4 bg-white text-ink border-b border-line ${className}`}>
      <div className="max-w-5xl mx-auto flex flex-col items-start gap-2">
        <div className="flex items-center gap-3">
          <Logo size="sm" href="/" />
          <span className="h-5 w-px bg-line" aria-hidden="true" />
          <h1 className="font-poppins text-lg md:text-xl font-semibold tracking-tight text-navy">
            {title}
          </h1>
        </div>
        {subtitle ? (
          <p className="font-poppins text-sm text-ink/80 max-w-[60ch]">
            {subtitle}
          </p>
        ) : null}
      </div>
    </header>
  );
};
