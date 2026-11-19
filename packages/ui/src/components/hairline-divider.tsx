import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface HairlineDividerProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
}

export const HairlineDivider: React.FC<HairlineDividerProps> = ({
  label,
  className,
  ...props
}) => {
  if (!label) {
    return (
      <hr
        className={twMerge(clsx("border-0 border-t border-mist my-6", className))}
        {...props}
      />
    );
  }

  return (
    <div
      className={twMerge(
        clsx("flex items-center gap-4 my-8 text-xs text-ink/60 font-body uppercase tracking-widest", className)
      )}
      {...props}
    >
      <div className="h-px bg-mist flex-1" />
      <span>{label}</span>
      <div className="h-px bg-mist flex-1" />
    </div>
  );
};

HairlineDivider.displayName = "HairlineDivider";
