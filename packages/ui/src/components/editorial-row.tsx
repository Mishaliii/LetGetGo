import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface EditorialRowProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  number?: string | number;
}

export const EditorialRow: React.FC<EditorialRowProps> = ({
  title,
  subtitle,
  action,
  number,
  className,
  children,
  ...props
}) => {
  return (
    <div
      className={twMerge(
        clsx(
          "flex flex-col md:flex-row md:items-baseline justify-between py-6 border-b border-mist gap-4",
          className
        )
      )}
      {...props}
    >
      <div className="flex items-baseline gap-4 max-w-xl">
        {number ? (
          <span className="font-body text-xs font-semibold text-monsoon tracking-wider">
            {typeof number === "number" ? String(number).padStart(2, "0") : number}
          </span>
        ) : null}
        <div>
          <div className="font-display text-xl md:text-2xl text-ink font-normal leading-snug">
            {title}
          </div>
          {subtitle ? (
            <div className="font-body text-sm text-ink/70 mt-1 max-w-[60ch]">
              {subtitle}
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-4 self-start md:self-auto flex-shrink-0">
        {children}
        {action}
      </div>
    </div>
  );
};

EditorialRow.displayName = "EditorialRow";
