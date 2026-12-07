import type {
  FlightProvider,
  FlightOffer,
  FlightSearchParams,
  FlightSearchResult
} from "./types";
import {
  DEMO_FLIGHT_SCHEDULES,
  buildDemoOffer
} from "../seed/demo/flights";
import {
  getTimeWindowForTime,
  matchesStopsFilter,
  parseDepartureWindowParam,
  parseStopsParam,
  sortFlightOffers
} from "./filters";
import { getFareCalendarDates, getKolkataTomorrowIsoDate } from "./dates";

export class DemoFlightProvider implements FlightProvider {
  public readonly name = "DemoFlightProvider";
  public readonly isDemo = true;

  public async search(params: FlightSearchParams): Promise<FlightSearchResult> {
    const origin = (params.origin || "DEL").toUpperCase();
    const destination = (params.destination || "COK").toUpperCase();
    const date = params.date || getKolkataTomorrowIsoDate();
    const passengers = Math.max(1, params.passengers || 1);

    // 1. Find matching seed schedules
    let matchedSchedules = DEMO_FLIGHT_SCHEDULES.filter(
      (s) => s.origin === origin && s.destination === destination
    );

    // If no direct schedule exists for specific pair, create dynamic synthetic demo schedule between any two airports
    if (matchedSchedules.length === 0) {
      matchedSchedules = [
        {
          airlineCode: "SA",
          flightNumber: `SA-${Math.abs(origin.charCodeAt(0) * 10 + destination.charCodeAt(0))}`,
          origin,
          destination,
          departureTime: "07:30",
          arrivalTime: "10:45",
          duration: "3h 15m",
          stops: 0,
          basePriceInr: 5200
        },
        {
          airlineCode: "ES",
          flightNumber: `ES-${Math.abs(origin.charCodeAt(1) * 10 + destination.charCodeAt(1))}`,
          origin,
          destination,
          departureTime: "14:15",
          arrivalTime: "17:35",
          duration: "3h 20m",
          stops: 0,
          basePriceInr: 5650
        },
        {
          airlineCode: "MS",
          flightNumber: `MS-${Math.abs(origin.charCodeAt(2) * 10 + destination.charCodeAt(2))}`,
          origin,
          destination,
          departureTime: "18:20",
          arrivalTime: "23:10",
          duration: "4h 50m",
          stops: 1,
          stopoverAirports: ["BLR"],
          basePriceInr: 4790
        }
      ];
    }

    let offers = matchedSchedules.map((schedule) =>
      buildDemoOffer(schedule, date, passengers)
    );

    // Apply filtering
    const selectedStops = parseStopsParam(params.stops);
    if (selectedStops.length > 0) {
      offers = offers.filter((o) => matchesStopsFilter(o.stops, selectedStops));
    }

    if (params.airline && params.airline !== "all") {
      const codes = params.airline
        .split(",")
        .map((c) => c.trim().toUpperCase())
        .filter(Boolean);
      if (codes.length > 0) {
        offers = offers.filter((o) => codes.includes(o.airlineCode));
      }
    }

    if (params.maxPrice && params.maxPrice > 0) {
      offers = offers.filter((o) => o.price.totalInr <= (params.maxPrice || 0));
    }

    const depWindow = parseDepartureWindowParam(params.departureWindow);
    if (depWindow !== "all") {
      offers = offers.filter(
        (o) => getTimeWindowForTime(o.departureTime) === depWindow
      );
    }

    // Apply sorting
    if (params.sort && params.sort !== "reset") {
      offers = sortFlightOffers(offers, params.sort);
    }

    // Date fare strip (3 days before and after date)
    const dateFares = await this.getDateFares(origin, destination, date);

    return {
      offers,
      totalCount: offers.length,
      dateFares,
      origin,
      destination,
      date,
      isDemo: true,
      providerName: this.name
    };
  }

  public async getOffer(offerId: string, passengers = 1): Promise<FlightOffer | null> {
    // Parse the deterministic offerId
    // Format: demo-{airlineCode}-{origin}-{destination}-{flightNumber}-{date}
    const parts = offerId.split("-");
    if (parts.length < 6 || parts[0] !== "demo") {
      return null;
    }

    const airlineCode = (parts[1] || "sa").toUpperCase();
    const origin = (parts[2] || "del").toUpperCase();
    const destination = (parts[3] || "cok").toUpperCase();
    const flightNumber = `${(parts[4] || "sa").toUpperCase()}-${parts[5]}`;
    const date = parts.slice(6).join("-") || getKolkataTomorrowIsoDate();

    let schedule = DEMO_FLIGHT_SCHEDULES.find(
      (s) =>
        s.airlineCode === airlineCode &&
        s.flightNumber.toLowerCase() === flightNumber.toLowerCase() &&
        s.origin === origin &&
        s.destination === destination
    );

    if (!schedule) {
      schedule = {
        airlineCode,
        flightNumber,
        origin,
        destination,
        departureTime: "08:00",
        arrivalTime: "11:15",
        duration: "3h 15m",
        stops: 0,
        basePriceInr: 5490
      };
    }

    return buildDemoOffer(schedule, date, Math.max(1, passengers || 1));
  }

  public async getDateFares(
    origin: string,
    destination: string,
    baseDate: string,
    now: Date = new Date()
  ): Promise<Record<string, number>> {
    const result: Record<string, number> = {};

    // Baseline fare
    const baseSchedule =
      DEMO_FLIGHT_SCHEDULES.find(
        (s) => s.origin === origin && s.destination === destination
      ) || DEMO_FLIGHT_SCHEDULES[0]!;

    const baseInr = baseSchedule.basePriceInr;

    // Next 7 days starting at selectedDate or today (Asia/Kolkata), whichever is later
    const dates = getFareCalendarDates(baseDate, now);
    for (let i = 0; i < dates.length; i++) {
      const dateStr = dates[i]!;
      const dayNum = parseInt(dateStr.split("-")[2] || "1", 10);
      const dayMultiplier = 1 + (Math.abs(i * 7 + (dayNum % 5)) % 6) * 0.05;
      result[dateStr] = Math.round(baseInr * dayMultiplier);
    }

    return result;
  }
}
