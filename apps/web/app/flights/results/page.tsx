import { renderFlightsShellPage, type RawFlightSearchParams } from "../../../lib/flights-page";

export const dynamic = "force-dynamic";

export default async function FlightResultsPage({
  searchParams
}: {
  searchParams: Promise<RawFlightSearchParams>;
}) {
  const params = await searchParams;
  return renderFlightsShellPage(params, { showGateways: false });
}
