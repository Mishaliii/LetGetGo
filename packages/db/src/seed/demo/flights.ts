import type { FlightOffer } from "../../flights/types";

export interface DemoAirline {
  code: string;
  name: string;
  fleet: string;
}

export const DEMO_AIRLINES: DemoAirline[] = [
  { code: "SA", name: "Sample Air", fleet: "A320neo" },
  { code: "ES", name: "Emerald Skies", fleet: "B737-800" },
  { code: "MS", name: "Malabar Skyways", fleet: "A321LR" },
  { code: "CW", name: "Coastal Wings", fleet: "ATR-72" }
];

export const DEMO_AIRPORTS: Record<string, { code: string; name: string; city: string; state: string }> = {
  DEL: { code: "DEL", name: "Indira Gandhi International Airport", city: "Delhi", state: "Delhi" },
  BOM: { code: "BOM", name: "Chhatrapati Shivaji Maharaj Intl", city: "Mumbai", state: "Maharashtra" },
  BLR: { code: "BLR", name: "Kempegowda International Airport", city: "Bengaluru", state: "Karnataka" },
  MAA: { code: "MAA", name: "Chennai International Airport", city: "Chennai", state: "Tamil Nadu" },
  HYD: { code: "HYD", name: "Rajiv Gandhi International Airport", city: "Hyderabad", state: "Telangana" },
  COK: { code: "COK", name: "Cochin International Airport", city: "Kochi", state: "Kerala" },
  TRV: { code: "TRV", name: "Thiruvananthapuram International", city: "Thiruvananthapuram", state: "Kerala" },
  CCJ: { code: "CCJ", name: "Calicut International Airport", city: "Kozhikode", state: "Kerala" },
  CNN: { code: "CNN", name: "Kannur International Airport", city: "Kannur", state: "Kerala" }
};

interface SeedSchedule {
  airlineCode: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  stops: number;
  stopoverAirports?: string[];
  basePriceInr: number;
}

export const DEMO_FLIGHT_SCHEDULES: SeedSchedule[] = [
  // DEL <-> COK
  { airlineCode: "SA", flightNumber: "SA-101", origin: "DEL", destination: "COK", departureTime: "06:05", arrivalTime: "09:20", duration: "3h 15m", stops: 0, basePriceInr: 5490 },
  { airlineCode: "ES", flightNumber: "ES-204", origin: "DEL", destination: "COK", departureTime: "09:30", arrivalTime: "12:50", duration: "3h 20m", stops: 0, basePriceInr: 5890 },
  { airlineCode: "MS", flightNumber: "MS-310", origin: "DEL", destination: "COK", departureTime: "13:15", arrivalTime: "18:05", duration: "4h 50m", stops: 1, stopoverAirports: ["BLR"], basePriceInr: 4950 },
  { airlineCode: "CW", flightNumber: "CW-402", origin: "DEL", destination: "COK", departureTime: "17:40", arrivalTime: "21:00", duration: "3h 20m", stops: 0, basePriceInr: 6200 },
  { airlineCode: "SA", flightNumber: "SA-108", origin: "DEL", destination: "COK", departureTime: "20:30", arrivalTime: "01:45", duration: "5h 15m", stops: 1, stopoverAirports: ["HYD"], basePriceInr: 4690 },

  // BOM <-> COK
  { airlineCode: "MS", flightNumber: "MS-302", origin: "BOM", destination: "COK", departureTime: "07:10", arrivalTime: "09:05", duration: "1h 55m", stops: 0, basePriceInr: 3890 },
  { airlineCode: "SA", flightNumber: "SA-115", origin: "BOM", destination: "COK", departureTime: "11:20", arrivalTime: "13:20", duration: "2h 00m", stops: 0, basePriceInr: 4190 },
  { airlineCode: "ES", flightNumber: "ES-212", origin: "BOM", destination: "COK", departureTime: "16:45", arrivalTime: "18:45", duration: "2h 00m", stops: 0, basePriceInr: 4450 },

  // BLR <-> TRV
  { airlineCode: "CW", flightNumber: "CW-410", origin: "BLR", destination: "TRV", departureTime: "06:30", arrivalTime: "07:45", duration: "1h 15m", stops: 0, basePriceInr: 2890 },
  { airlineCode: "SA", flightNumber: "SA-122", origin: "BLR", destination: "TRV", departureTime: "12:00", arrivalTime: "13:20", duration: "1h 20m", stops: 0, basePriceInr: 3100 },
  { airlineCode: "MS", flightNumber: "MS-325", origin: "BLR", destination: "TRV", departureTime: "18:15", arrivalTime: "19:35", duration: "1h 20m", stops: 0, basePriceInr: 3350 },

  // MAA <-> CCJ
  { airlineCode: "ES", flightNumber: "ES-230", origin: "MAA", destination: "CCJ", departureTime: "08:15", arrivalTime: "09:30", duration: "1h 15m", stops: 0, basePriceInr: 2990 },
  { airlineCode: "CW", flightNumber: "CW-420", origin: "MAA", destination: "CCJ", departureTime: "15:40", arrivalTime: "17:00", duration: "1h 20m", stops: 0, basePriceInr: 3250 },

  // Return legs & General Kerala Hub connections
  { airlineCode: "SA", flightNumber: "SA-102", origin: "COK", destination: "DEL", departureTime: "10:15", arrivalTime: "13:30", duration: "3h 15m", stops: 0, basePriceInr: 5490 },
  { airlineCode: "ES", flightNumber: "ES-205", origin: "COK", destination: "DEL", departureTime: "14:00", arrivalTime: "17:20", duration: "3h 20m", stops: 0, basePriceInr: 5890 },
  { airlineCode: "MS", flightNumber: "MS-303", origin: "COK", destination: "BOM", departureTime: "10:00", arrivalTime: "12:00", duration: "2h 00m", stops: 0, basePriceInr: 3950 },
  { airlineCode: "CW", flightNumber: "CW-411", origin: "TRV", destination: "BLR", departureTime: "08:30", arrivalTime: "09:45", duration: "1h 15m", stops: 0, basePriceInr: 2950 }
];

export function buildDemoOffer(
  schedule: SeedSchedule,
  date: string,
  passengers = 1,
  createdAtMs = Date.now()
): FlightOffer {
  const airline = DEMO_AIRLINES.find((a) => a.code === schedule.airlineCode) || DEMO_AIRLINES[0]!;
  const originAirport = DEMO_AIRPORTS[schedule.origin]?.name || `${schedule.origin} Airport`;
  const destAirport = DEMO_AIRPORTS[schedule.destination]?.name || `${schedule.destination} Airport`;

  const basePricePerPax = schedule.basePriceInr;
  const taxesPerPax = Math.round(basePricePerPax * 0.12);
  const feesPerPax = 350;
  const totalPerPax = basePricePerPax + taxesPerPax + feesPerPax;

  const totalInr = totalPerPax * Math.max(1, passengers);
  const totalPaise = totalInr * 100;
  const baseFarePaise = basePricePerPax * passengers * 100;
  const taxesPaise = taxesPerPax * passengers * 100;
  const feesPaise = feesPerPax * passengers * 100;

  // Stable deterministic offer ID based on schedule and date
  const offerId = `demo-${schedule.airlineCode.toLowerCase()}-${schedule.origin.toLowerCase()}-${schedule.destination.toLowerCase()}-${schedule.flightNumber.toLowerCase()}-${date}`;

  // 15 minutes offer validity window
  const createdAt = new Date(createdAtMs).toISOString();
  const expiresAt = new Date(createdAtMs + 15 * 60 * 1000).toISOString();

  return {
    id: offerId,
    airline: airline.name,
    airlineCode: airline.code,
    origin: schedule.origin,
    destination: schedule.destination,
    departureTime: schedule.departureTime,
    arrivalTime: schedule.arrivalTime,
    duration: schedule.duration,
    stops: schedule.stops,
    stopoverAirports: schedule.stopoverAirports,
    segments: [
      {
        carrierName: airline.name,
        carrierCode: airline.code,
        flightNumber: schedule.flightNumber,
        origin: schedule.origin,
        originAirport,
        destination: schedule.destination,
        destinationAirport: destAirport,
        departureTime: schedule.departureTime,
        arrivalTime: schedule.arrivalTime,
        duration: schedule.duration,
        aircraft: airline.fleet,
        cabinClass: "Economy"
      }
    ],
    price: {
      baseFarePaise,
      taxesPaise,
      feesPaise,
      totalPaise,
      totalInr,
      currency: "INR"
    },
    isDemo: true,
    createdAt,
    expiresAt,
    seatsRemaining: 7,
    baggage: {
      cabin: "7 kg cabin baggage (1 piece)",
      checkin: "15 kg standard check-in luggage included"
    },
    cancellationPolicy: {
      refundable: true,
      penaltyFeePaise: 150000, // ₹1,500
      refundTerms:
        "Full refund minus ₹1,500 airline fee if cancelled at least 24 hours before scheduled departure. Within 24 hours, statutory taxes remain refundable."
    },
    sellerDisclosure:
      "Demo mode fare display. Fulfilled by licensed airline partner in live mode; fictional Sample Air demo reservation."
  };
}
