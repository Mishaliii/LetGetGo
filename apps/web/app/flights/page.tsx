import {
  hasExplicitFlightSearchParams,
  renderFlightsShellPage,
  type RawFlightSearchParams
} from "../../lib/flights-page";

export const dynamic = "force-dynamic";

export default async function FlightsPage({
  searchParams
}: {
  searchParams: Promise<RawFlightSearchParams>;
}) {
  const params = await searchParams;
  const mode = hasExplicitFlightSearchParams(params) ? "results" : "search";
  return renderFlightsShellPage(params, { mode, showGateways: true });
}
