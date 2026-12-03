export type LogoSize = "xs" | "sm" | "md" | "lg";

export interface LogoProps {
  size?: LogoSize;
  href?: string;
  alt?: string;
  className?: string;
  onClick?: () => void;
}

const SIZE_CLASSES: Record<LogoSize, string> = {
  xs: "h-7 w-auto",
  sm: "h-9 sm:h-10 w-auto",
  md: "h-11 sm:h-12 w-auto",
  lg: "h-12 sm:h-16 w-auto"
};

/**
 * Single shared LetGetGo brand logo component using the approved /images/logo.png asset
 * (gradient wordmark with ANYWHERE subtitle).
 */
export function Logo({
  size = "sm",
  href,
  alt = "LetGetGo Anywhere",
  className = "",
  onClick
}: LogoProps) {
  const image = (
    <img
      src="/images/logo.png"
      alt={alt}
      width={180}
      height={54}
      className={`${SIZE_CLASSES[size]} max-w-full object-contain select-none ${className}`.trim()}
    />
  );

  if (href) {
    return (
      <a
        href={href}
        onClick={onClick}
        aria-label={alt}
        className="inline-flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy rounded-sm"
      >
        {image}
      </a>
    );
  }

  return image;
}
