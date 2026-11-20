import React from "react";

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
    <header className={`py-6 px-4 bg-white text-ink border-b border-line ${className}`}>
      <div className="max-w-5xl mx-auto flex flex-col items-start gap-1">
        <h1 className="font-poppins text-2xl md:text-3xl font-semibold tracking-tight text-navy">
          {title}
        </h1>
        {subtitle ? (
          <p className="font-poppins text-sm text-ink/80 max-w-[60ch]">
            {subtitle}
          </p>
        ) : null}
      </div>
    </header>
  );
};
