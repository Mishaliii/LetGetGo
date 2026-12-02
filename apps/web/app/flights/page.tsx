import React from "react";
import Link from "next/link";
import { Header, CategoryPills, Footer, Badge, PillButton } from "@letgetgo/ui";
import { DemoBanner } from "../../components/demo-banner";
import { FlightSearchBand } from "../../components/flight-search-band";
import { ContextualWhatsApp } from "../../components/contextual-whatsapp";
import { Plane, ShieldAlert, Clock } from "lucide-react";

interface FlightsPageProps {
  searchParams: Promise<{
    origin?: string;
    destination?: string;
    date?: string;
    passengers?: string;
    trip?: "oneway" | "roundtrip";
  }>;
}

export const revalidate = 60;

const KERALA_GATEWAYS = [
  {
    code: "COK",
    city: "Kochi (Cochin)",
    airport: "Cochin International Airport",
    hubFor: "Munnar, Alappuzha backwaters, Fort Kochi heritage",
    sampleFareInr: 5490,
    routes: ["Delhi (DEL)", "Mumbai (BOM)", "Bengaluru (BLR)"]
  },
  {
    code: "TRV",
    city: "Thiruvananthapuram",
    airport: "Trivandrum International Airport",
    hubFor: "Kovalam, Varkala cliff beaches, Ponmudi hills",
    sampleFareInr: 2890,
    routes: ["Bengaluru (BLR)", "Chennai (MAA)", "Mumbai (BOM)"]
  },
  {
    code: "CCJ",
    city: "Kozhikode (Calicut)",
    airport: "Calicut International Airport",
    hubFor: "Wayanad rainforest, Beypore shipyard, Malabar food",
    sampleFareInr: 2990,
    routes: ["Chennai (MAA)", "Bengaluru (BLR)", "Delhi (DEL)"]
  },
  {
    code: "CNN",
    city: "Kannur",
    airport: "Kannur International Airport",
    hubFor: "Bekal Fort, Theyyam cultural circuits, North Malabar",
    sampleFareInr: 3450,
    routes: ["Bengaluru (BLR)", "Hyderabad (HYD)", "Mumbai (BOM)"]
  }
];

function getTomorrowIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0]!;
}

export default async function FlightsLandingPage({ searchParams }: FlightsPageProps) {
  const params = await searchParams;
  const initialOrigin = params.origin ? params.origin.toUpperCase() : "DEL";
  const initialDestination = params.destination ? params.destination.toUpperCase() : "COK";
  const initialDate = params.date || getTomorrowIsoDate();
  const initialPax = params.passengers ? parseInt(params.passengers, 10) : 1;
  const initialTripType = params.trip === "roundtrip" ? "roundtrip" : "oneway";
  const targetDate = initialDate;

  return (
    <div className="min-h-screen bg-ground text-ink flex flex-col justify-between selection:bg-navy selection:text-white w-full overflow-x-hidden font-poppins">
      <Header variant="inner" activePath="/flights" />
      <CategoryPills activeCategory="flights" />
      <DemoBanner itemType="flight fares or seat availability" />

      <main className="w-full flex-1">
        {/* ==================================================================
            Flight Search Hero Section
           ================================================================== */}
        <section className="bg-white border-b border-line px-4 sm:px-6 md:px-12 py-10 md:py-14 w-full">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="max-w-[65ch]">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="info">Flight Search</Badge>
                <span className="text-xs text-muted font-mono uppercase tracking-wider font-semibold">
                  Kerala Gateways &bull; Sample Mode
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-navy leading-tight">
                Search flights to Kerala gateways.
              </h1>
              <p className="text-sm sm:text-base text-ink/80 leading-relaxed mt-2">
                Compare direct and connecting schedules across fictional demo carriers. Fares include standard taxes and fees with full transparent breakdown.
              </p>
            </div>

            {/* Gradient Search Band */}
            <div className="pt-2">
              <FlightSearchBand
                initialOrigin={initialOrigin}
                initialDestination={initialDestination}
                initialDate={initialDate}
                initialPax={initialPax}
                initialTripType={initialTripType}
              />
            </div>
          </div>
        </section>

        {/* ==================================================================
            Kerala Airport Gateways Directory
           ================================================================== */}
        <section className="px-4 sm:px-6 md:px-12 py-12 max-w-7xl mx-auto w-full space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-line pb-4 gap-2">
            <div>
              <h2 className="text-2xl font-bold text-navy">
                Kerala Airport Gateways
              </h2>
              <p className="text-xs text-ink/75 mt-1">
                Choose the nearest airport to your onward destination to minimize ghat road travel.
              </p>
            </div>
            <span className="text-xs font-mono text-muted">
              4 International Airports
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {KERALA_GATEWAYS.map((gateway) => (
              <div
                key={gateway.code}
                className="bg-white rounded-2xl border border-line p-6 shadow-xs flex flex-col justify-between hover:border-navy transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono font-bold text-navy bg-ground px-2.5 py-1 rounded-md border border-line">
                      {gateway.code}
                    </span>
                    <span className="text-[11px] font-mono text-ink/70 bg-ground/80 px-2 py-0.5 rounded">
                      Sample
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-navy mb-1">
                    {gateway.city}
                  </h3>
                  <p className="text-xs text-muted mb-3">
                    {gateway.airport}
                  </p>

                  <div className="text-xs text-ink/80 leading-relaxed bg-ground/40 p-3 rounded-xl border border-line/60 mb-4">
                    <strong className="block text-navy font-semibold text-[11px] uppercase tracking-wider mb-1 font-mono">
                      Ideal Gateway For
                    </strong>
                    {gateway.hubFor}
                  </div>
                </div>

                <div className="pt-4 border-t border-line flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-muted block">From</span>
                    <span className="text-sm font-bold text-navy">
                      ₹{gateway.sampleFareInr.toLocaleString("en-IN")}
                    </span>
                    <span className="text-[10px] text-muted font-mono ml-1">
                      Sample
                    </span>
                  </div>

                  <Link
                    href={`/flights/results?from=DEL&to=${gateway.code}&date=${targetDate}&pax=1&trip=oneway`}
                  >
                    <PillButton variant="outline" size="sm" className="text-xs">
                      View Fares &rarr;
                    </PillButton>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ==================================================================
            Booking & Flight Guarantee Notice
           ================================================================== */}
        <section className="bg-white border-t border-b border-line px-4 sm:px-6 md:px-12 py-10 w-full">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-ground flex items-center justify-center shrink-0 border border-line">
                <Clock className="w-5 h-5 text-navy" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-navy">
                  15-Minute Fare Validity
                </h4>
                <p className="text-xs text-ink/75 leading-relaxed mt-1">
                  Flight offers refresh dynamically. Fares and seat allocations are reserved during checkout for fifteen minutes.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-ground flex items-center justify-center shrink-0 border border-line">
                <Plane className="w-5 h-5 text-navy" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-navy">
                  Kerala Gateways
                </h4>
                <p className="text-xs text-ink/75 leading-relaxed mt-1">
                  Direct connection to inter-city fixed-fare transfer routes right from airport exit gates with zero surge pricing.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-ground flex items-center justify-center shrink-0 border border-line">
                <ShieldAlert className="w-5 h-5 text-red" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-navy">
                  Transparent Terms
                </h4>
                <p className="text-xs text-ink/75 leading-relaxed mt-1">
                  Plain-language cancellation timelines and statutory tax refund rules displayed upfront before any booking action.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <ContextualWhatsApp destinationName="Flights Desk" />
      <Footer />
    </div>
  );
}
