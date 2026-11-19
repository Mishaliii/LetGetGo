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
    <header className={`py-6 px-4 bg-paper text-ink border-b border-mist ${className}`}>
      <div className="max-w-4xl mx-auto">
        <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-monsoon">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-2 font-body text-sm text-ink/80 max-w-[60ch]">
            {subtitle}
          </p>
        ) : null}
      </div>
    </header>
  );
};
