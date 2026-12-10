import { getFlightProvider } from "@letgetgo/db";
import { requireAdminPortalUser } from "../../../../lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminFlightsPage({
  searchParams
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  await requireAdminPortalUser();
  const { tab = "routes" } = await searchParams;
  const provider = getFlightProvider();

  const headingMap: Record<string, string> = {
    routes: "Flight Routes",
    airports: "Airports",
    airlines: "Airlines",
    featured: "Featured Flights"
  };

  if (!provider) {
    return (
      <div className="bg-white border border-line p-5 space-y-4">
        <h1 className="font-display text-xl sm:text-2xl font-semibold text-ink">
          {headingMap[tab] || "Flight Routes"}
        </h1>
        <p className="text-sm text-muted">
          No flight provider is configured (FLIGHT_PROVIDER is unset or partner feed unconfigured).
        </p>
      </div>
    );
  }

  const sampleSearch = await provider.search({
    origin: "DEL",
    destination: "COK",
    date: new Date().toISOString().slice(0, 10),
    passengers: 1,
    tripType: "oneway"
  });

  const offers = sampleSearch.offers;
  const isDemo = sampleSearch.isDemo;

  return (
    <div className="bg-white border border-line p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <h1 className="font-display text-xl sm:text-2xl font-semibold text-ink">
          {headingMap[tab] || "Flight Routes"}
        </h1>
        {isDemo ? (
          <span className="rounded bg-navy text-white px-2.5 py-0.5 text-[11px] font-mono">
            Sample Data
          </span>
        ) : null}
      </div>

      {isDemo ? (
        <div className="border border-line bg-ground px-4 py-2.5 text-xs text-ink">
          Demo data: not real fares or airline inventory. Powered by demo sample provider until a licensed partner feed is connected.
        </div>
      ) : null}

      {offers.length === 0 ? (
        <p className="text-sm text-muted py-4">No flight offers returned by the active provider.</p>
      ) : (
        <div className="overflow-x-auto border border-line">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-ground border-b border-line text-xs uppercase tracking-wide text-muted">
                <th className="py-2.5 px-3 font-semibold">Route</th>
                <th className="py-2.5 px-3 font-semibold">Carrier</th>
                <th className="py-2.5 px-3 font-semibold">Flight</th>
                <th className="py-2.5 px-3 font-semibold">Fare (INR)</th>
              </tr>
            </thead>
            <tbody>
              {offers.map((offer) => {
                const seg = offer.segments[0];
                return (
                  <tr key={offer.id} className="border-b border-line last:border-b-0">
                    <td className="py-2.5 px-3 font-medium text-ink">
                      {offer.origin} &rarr; {offer.destination}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-muted">
                      {offer.airline} ({offer.airlineCode})
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs text-muted">
                      {seg?.flightNumber ?? "—"}
                    </td>
                    <td className="py-2.5 px-3 text-xs font-semibold text-navy tabular-nums">
                      ₹ {Math.round(offer.price.totalPaise / 100).toLocaleString("en-IN")}{" "}
                      {isDemo ? "Sample" : ""}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
