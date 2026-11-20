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
          "flex flex-col md:flex-row md:items-baseline justify-between py-6 border-b border-line gap-4 text-ink font-poppins",
          className
        )
      )}
      {...props}
    >
      <div className="flex items-baseline gap-4 max-w-xl">
        {number ? (
          <span className="text-xs font-semibold text-navy tracking-wider">
            {typeof number === "number" ? String(number).padStart(2, "0") : number}
          </span>
        ) : null}
        <div>
          <div className="text-xl md:text-2xl text-navy font-semibold leading-snug">
            {title}
          </div>
          {subtitle ? (
            <div className="text-sm text-ink/70 mt-1 max-w-[60ch]">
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
