import React from "react";

export function LandingCollage({ surface = "ground" }: { surface?: "white" | "ground" } = {}) {
  return (
    <section className={`w-full ${surface === "ground" ? "bg-ground" : "bg-white"} border-b border-line py-12 md:py-16`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: 1 Tall Image */}
          {/* TODO(content): High-resolution owned editorial photography of traditional Kerala heritage architecture */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-line min-h-[360px] lg:min-h-[460px] flex flex-col justify-end p-6 relative overflow-hidden shadow-xs">
            <div className="relative z-10 bg-ground rounded-xl p-4 border border-line shadow-xs">
              <span className="text-[10px] uppercase font-bold text-navy tracking-wider block">
                Editorial Showcase
              </span>
              <h3 className="text-base font-bold text-navy mt-0.5">
                Authentic Kerala Stays &amp; Backwaters
              </h3>
              <p className="text-xs text-ink/80 mt-1">
                Photo coming soon. Traditional Kerala heritage architecture and backwater estates.
              </p>
            </div>
          </div>

          {/* Right: 2 Stacked Wide Images */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* TODO(content): Gap Road & Munnar hairpin panorama */}
            <div className="bg-white rounded-2xl border border-line min-h-[170px] lg:min-h-[218px] flex flex-col justify-end p-5 relative overflow-hidden shadow-xs">
              <div className="relative z-10 bg-ground rounded-xl p-3 border border-line shadow-xs max-w-md">
                <span className="text-[10px] uppercase font-bold text-navy tracking-wider block">
                  Scenic Ghat Highways
                </span>
                <p className="text-xs text-ink/80">
                  Photo coming soon. Gap Road and Munnar hairpin road panorama.
                </p>
              </div>
            </div>

            {/* TODO(content): Fort Kochi Chinese fishing nets and harbour sunset */}
            <div className="bg-white rounded-2xl border border-line min-h-[170px] lg:min-h-[218px] flex flex-col justify-end p-5 relative overflow-hidden shadow-xs">
              <div className="relative z-10 bg-ground rounded-xl p-3 border border-line shadow-xs max-w-md">
                <span className="text-[10px] uppercase font-bold text-navy tracking-wider block">
                  Coastal Heritage &amp; Marine Ports
                </span>
                <p className="text-xs text-ink/80">
                  Photo coming soon. Fort Kochi Chinese fishing nets and historic harbour sunset.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
