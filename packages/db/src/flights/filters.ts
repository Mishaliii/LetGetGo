import type {
  DepartureTimeWindow,
  FlightOffer,
  FlightSortOption
} from "./types";

export type CanonicalFlightSort =
  | "recommended"
  | "price"
  | "duration"
  | "departure"
  | "arrival";

export function parseFlightDurationMinutes(duration: string): number {
  const hoursMatch = duration.match(/(\d+)\s*h/i);
  const minsMatch = duration.match(/(\d+)\s*m/i);
  const h = hoursMatch ? parseInt(hoursMatch[1]!, 10) : 0;
  const m = minsMatch ? parseInt(minsMatch[1]!, 10) : 0;
  return h * 60 + m;
}

export function getTimeWindowForTime(
  timeStr: string
): Exclude<DepartureTimeWindow, "all"> {
  const hour = parseInt(timeStr.split(":")[0] || "0", 10);
  if (hour < 6) return "early_morning";
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  return "evening";
}

export function parseDepartureWindowParam(
  raw?: string | null
): DepartureTimeWindow {
  if (
    raw === "early_morning" ||
    raw === "morning" ||
    raw === "afternoon" ||
    raw === "evening"
  ) {
    return raw;
  }
  return "all";
}

export function parseStopsParam(raw?: string | null): string[] {
  if (!raw || raw === "all") return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s === "0" || s === "1" || s === "2" || s === "2+");
}

export function matchesStopsFilter(stops: number, selectedStops: string[]): boolean {
  if (selectedStops.length === 0) return true;
  return selectedStops.some((token) => {
    if (token === "0") return stops === 0;
    if (token === "1") return stops === 1;
    if (token === "2" || token === "2+") return stops >= 2;
    return false;
  });
}

export function normalizeFlightSort(
  raw?: string | null
): CanonicalFlightSort {
  switch (raw) {
    case "departure":
    case "earliest":
      return "departure";
    case "duration":
    case "fastest":
      return "duration";
    case "arrival":
      return "arrival";
    case "price":
    case "cheapest":
      return "price";
    case "recommended":
    default:
      return "recommended";
  }
}

export function sortFlightOffers(
  offers: FlightOffer[],
  sort?: FlightSortOption | string | null
): FlightOffer[] {
  const normalized = normalizeFlightSort(sort);
  const copy = [...offers];

  if (normalized === "price") {
    return copy.sort((a, b) => a.price.totalInr - b.price.totalInr);
  }
  if (normalized === "duration") {
    return copy.sort(
      (a, b) =>
        parseFlightDurationMinutes(a.duration) -
        parseFlightDurationMinutes(b.duration)
    );
  }
  if (normalized === "departure") {
    return copy.sort((a, b) => a.departureTime.localeCompare(b.departureTime));
  }
  if (normalized === "arrival") {
    return copy.sort((a, b) => a.arrivalTime.localeCompare(b.arrivalTime));
  }

  // "recommended": fewest stops first, then lowest price, then shortest duration
  return copy.sort((a, b) => {
    if (a.stops !== b.stops) return a.stops - b.stops;
    if (a.price.totalInr !== b.price.totalInr) {
      return a.price.totalInr - b.price.totalInr;
    }
    return (
      parseFlightDurationMinutes(a.duration) -
      parseFlightDurationMinutes(b.duration)
    );
  });
}
