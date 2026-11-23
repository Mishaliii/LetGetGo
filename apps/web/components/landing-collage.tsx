import React from "react";

export function LandingCollage() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: 1 Tall Image */}
        <div className="lg:col-span-5 bg-ground rounded-2xl border border-line min-h-[360px] lg:min-h-[460px] flex flex-col justify-end p-6 relative overflow-hidden shadow-xs">
          <div className="relative z-10 bg-white/90 backdrop-blur-xs rounded-xl p-4 border border-line/60">
            <span className="text-[10px] uppercase font-bold text-red tracking-wider block">
              Editorial Showcase
            </span>
            <h3 className="text-base font-bold text-navy mt-0.5">
              Authentic Kerala Stays &amp; Backwaters
            </h3>
            <p className="text-xs text-muted mt-1">
              TODO(content): High-resolution owned editorial photography of traditional Kerala heritage architecture.
            </p>
          </div>
        </div>

        {/* Right: 2 Stacked Wide Images */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="bg-ground rounded-2xl border border-line min-h-[170px] lg:min-h-[218px] flex flex-col justify-end p-5 relative overflow-hidden shadow-xs">
            <div className="relative z-10 bg-white/90 backdrop-blur-xs rounded-xl p-3 border border-line/60 max-w-md">
              <span className="text-[10px] uppercase font-bold text-navy tracking-wider block">
                Scenic Ghat Highways
              </span>
              <p className="text-xs text-muted">
                TODO(content): Gap Road &amp; Munnar hairpin panorama.
              </p>
            </div>
          </div>

          <div className="bg-ground rounded-2xl border border-line min-h-[170px] lg:min-h-[218px] flex flex-col justify-end p-5 relative overflow-hidden shadow-xs">
            <div className="relative z-10 bg-white/90 backdrop-blur-xs rounded-xl p-3 border border-line/60 max-w-md">
              <span className="text-[10px] uppercase font-bold text-navy tracking-wider block">
                Coastal Heritage &amp; Marine Ports
              </span>
              <p className="text-xs text-muted">
                TODO(content): Fort Kochi Chinese fishing nets and harbour sunset.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
