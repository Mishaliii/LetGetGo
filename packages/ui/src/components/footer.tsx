import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface FooterProps extends React.HTMLAttributes<HTMLElement> {
  currentYear?: number;
}

export const Footer: React.FC<FooterProps> = ({
  currentYear = new Date().getFullYear(),
  className,
  ...props
}) => {
  return (
    <footer
      className={twMerge(
        clsx(
          "w-full bg-paper border-t border-mist px-6 md:px-12 py-16 text-ink/70 font-body text-xs",
          className
        )
      )}
      {...props}
    >
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between gap-12">
        <div className="max-w-md">
          <div className="font-display text-2xl text-ink font-normal mb-3">
            LetGetGo
          </div>
          <p className="leading-relaxed text-ink/80 max-w-[50ch] mb-4">
            Kerala-first travel platform. Curated journeys, fixed-price verified ground transfers, and high-touch planning.
          </p>
          <p className="text-ink/60 text-[11px] leading-relaxed">
            Data processed in compliance with the Digital Personal Data Protection (DPDP) Act.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-10 md:gap-16">
          <div>
            <div className="uppercase tracking-widest text-ink font-semibold mb-3 text-[11px]">
              Platform
            </div>
            <ul className="space-y-2">
              <li><a href="/#transfers" className="hover:text-monsoon transition-colors">Verified Transfers</a></li>
              <li><a href="/kerala" className="hover:text-monsoon transition-colors">Kerala Destinations</a></li>
              <li><a href="/#space" className="hover:text-monsoon transition-colors">Trip Space</a></li>
            </ul>
          </div>

          <div>
            <div className="uppercase tracking-widest text-ink font-semibold mb-3 text-[11px]">
              Sister Brands
            </div>
            <ul className="space-y-2">
              <li className="text-ink/90 font-medium">LetGetGo</li>
              <li className="text-ink/50">Thrillworth (Adventure)</li>
              <li className="text-ink/50">LetGetCare (Wellness)</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto mt-12 pt-6 border-t border-mist/60 flex flex-col sm:flex-row justify-between items-center gap-4 text-ink/50 text-[11px]">
        <div>&copy; {currentYear} LetGetGo. All rights reserved.</div>
        <div>Cochin, Kerala, India</div>
      </div>
    </footer>
  );
};

Footer.displayName = "Footer";
