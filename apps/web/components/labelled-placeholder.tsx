"use client";

import React, { useState } from "react";
import Image from "next/image";

interface LabelledPlaceholderProps {
  title: string;
  category?: string;
  isDemo?: boolean;
  src?: string | null;
  aspect?: string; // e.g. "aspect-4/3", "h-full", etc.
  className?: string;
  sizes?: string;
  priority?: boolean;
}

export function LabelledPlaceholder({
  title,
  category,
  isDemo = true,
  src,
  aspect = "aspect-4/3",
  className = "",
  sizes = "(max-width: 640px) 100vw, 320px",
  priority = false
}: LabelledPlaceholderProps) {
  const [imageError, setImageError] = useState(false);

  // If a valid image URL is provided (not an SVG placeholder or demo URL) and has not errored:
  const hasRealPhoto = Boolean(
    src &&
    !imageError &&
    !src.includes("/images/placeholders/") &&
    !src.includes("placeholder")
  );

  if (hasRealPhoto && src) {
    return (
      <div className={`relative w-full overflow-hidden bg-ground ${aspect} ${className}`}>
        <Image
          src={src}
          alt={title}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover"
          onError={() => setImageError(true)}
        />
        {category && (
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-navy/90 text-white shadow-xs">
            {category}
          </span>
        )}
        {isDemo && (
          <span className="absolute top-2.5 right-2.5 bg-navy/80 text-white text-[9px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider">
            Sample
          </span>
        )}
      </div>
    );
  }

  // Consistent labelled placeholder component matching packages
  return (
    <div
      className={`relative w-full overflow-hidden bg-ground flex flex-col items-center justify-center p-4 text-center border-b border-line select-none ${aspect} ${className}`}
    >
      {category && (
        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-navy/90 text-white shadow-xs">
          {category}
        </span>
      )}
      {isDemo && (
        <span className="absolute top-2.5 right-2.5 bg-navy/80 text-white text-[9px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider">
          Sample
        </span>
      )}
      <div className="space-y-1">
        <span className="text-[11px] font-bold text-navy/70 uppercase tracking-widest block line-clamp-1">
          {title}
        </span>
        <span className="text-[10px] text-muted block">
          TODO(content): Kerala photography
        </span>
      </div>
    </div>
  );
}
