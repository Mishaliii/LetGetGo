import { PillButton } from "./pill-button";
import { Badge } from "./badge";
import { Clock, ArrowRight } from "lucide-react";

export interface FlightSegmentSummary {
  departureTime: string;
  departureAirport: string;
  arrivalTime: string;
  arrivalAirport: string;
  durationText: string;
  stopsCount: number;
  airlineName: string;
  flightNumber: string;
}

export interface ResultCardProps {
  segment?: FlightSegmentSummary;
  pricePaise?: number;
  isPlaceholder?: boolean;
  refundable?: boolean;
  isLoading?: boolean;
  isEmpty?: boolean;
  emptyMessage?: string;
  onBook?: () => void;
  className?: string;
}

function formatPaiseToInr(paise?: number): string {
  if (paise === undefined || isNaN(paise)) return "₹ ----";
  const rupees = Math.floor(paise / 100);
  return `₹ ${rupees.toLocaleString("en-IN")}`;
}

export function ResultCard({
  segment,
  pricePaise,
  isPlaceholder = false,
  refundable = true,
  isLoading = false,
  isEmpty = false,
  emptyMessage = "No flights available matching this route criteria.",
  onBook,
  className = ""
}: ResultCardProps) {
  if (isEmpty) {
    return (
      <div
        className={`bg-white rounded-xl border border-line p-8 text-center text-ink space-y-3 ${className}`}
      >
        <p className="text-sm font-medium text-ink">{emptyMessage}</p>
        <p className="text-xs text-muted">Try modifying your dates or departure filters.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div
        className={`bg-white rounded-xl border border-line p-6 shadow-sm animate-pulse space-y-4 ${className}`}
      >
        <div className="flex justify-between items-center">
          <div className="h-4 w-32 bg-line rounded" />
          <div className="h-4 w-16 bg-line rounded" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center pt-2">
          <div className="h-8 w-24 bg-line rounded" />
          <div className="h-4 w-28 bg-line rounded" />
          <div className="h-8 w-24 bg-line rounded" />
          <div className="h-10 w-28 bg-line rounded-full justify-self-end" />
        </div>
      </div>
    );
  }

  const {
    departureTime = "--:--",
    departureAirport = "---",
    arrivalTime = "--:--",
    arrivalAirport = "---",
    durationText = "--h --m",
    stopsCount = 0,
    airlineName = "Scheduled Partner",
    flightNumber = "---"
  } = segment || {};

  const stopsBadgeText =
    stopsCount === 0 ? "Non-stop" : `${stopsCount} Stop${stopsCount > 1 ? "s" : ""}`;

  return (
    <div
      className={`bg-white rounded-xl border border-line p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow duration-200 text-ink space-y-4 ${className}`}
    >
      {/* Top Header: Airline & Refund Policy */}
      <div className="flex justify-between items-center border-b border-line pb-3">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-sm text-navy">{airlineName}</span>
          <span className="text-xs text-muted font-mono">{flightNumber}</span>
        </div>
        <div>
          {refundable ? (
            <Badge variant="success">Refundable</Badge>
          ) : (
            <Badge variant="default">Non-refundable</Badge>
          )}
        </div>
      </div>

      {/* Main Grid: Departure -> Flight Route Line -> Arrival -> Price + CTA */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Departure */}
        <div className="md:col-span-3 text-left">
          <div className="text-xl sm:text-2xl font-bold text-ink">{departureTime}</div>
          <div className="text-xs font-medium text-navy mt-0.5">{departureAirport}</div>
        </div>

        {/* Flight Route Indicator */}
        <div className="md:col-span-4 flex flex-col items-center justify-center text-center px-2">
          <div className="text-xs text-muted flex items-center gap-1 mb-1">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{durationText}</span>
          </div>
          <div className="w-full flex items-center gap-1">
            <div className="h-[2px] bg-line flex-1" />
            <ArrowRight className="w-4 h-4 text-navy shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-1">
            <Badge variant={stopsCount === 0 ? "info" : "warning"}>{stopsBadgeText}</Badge>
          </div>
        </div>

        {/* Arrival */}
        <div className="md:col-span-2 text-left md:text-right">
          <div className="text-xl sm:text-2xl font-bold text-ink">{arrivalTime}</div>
          <div className="text-xs font-medium text-navy mt-0.5">{arrivalAirport}</div>
        </div>

        {/* Price & Book CTA */}
        <div className="md:col-span-3 flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center border-t md:border-t-0 md:border-l border-line pt-3 md:pt-0 md:pl-6 gap-2">
          <div className="text-left md:text-right">
            <span className="text-xs text-muted block">From</span>
            <span className="text-xl sm:text-2xl font-bold text-red">
              {isPlaceholder ? "₹ ----" : formatPaiseToInr(pricePaise)}
            </span>
          </div>
          <PillButton variant="red" size="md" onClick={onBook} className="w-auto px-6">
            Book
          </PillButton>
        </div>
      </div>
    </div>
  );
}
