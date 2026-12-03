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

export class DemoFlightProvider implements FlightProvider {
  public readonly name = "DemoFlightProvider";
  public readonly isDemo = true;

  public async search(params: FlightSearchParams): Promise<FlightSearchResult> {
    const origin = (params.origin || "DEL").toUpperCase();
    const destination = (params.destination || "COK").toUpperCase();
    const date = params.date || new Date().toISOString().split("T")[0]!;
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
    if (params.stops && params.stops !== "all") {
      if (params.stops === "0") {
        offers = offers.filter((o) => o.stops === 0);
      } else if (params.stops === "1") {
        offers = offers.filter((o) => o.stops === 1);
      } else if (params.stops === "2+") {
        offers = offers.filter((o) => o.stops >= 2);
      }
    }

    if (params.airline && params.airline !== "all") {
      offers = offers.filter((o) => o.airlineCode === params.airline);
    }

    if (params.maxPrice && params.maxPrice > 0) {
      offers = offers.filter((o) => o.price.totalInr <= (params.maxPrice || 0));
    }

    if (params.departureWindow && params.departureWindow !== "all") {
      offers = offers.filter((o) => {
        const hour = parseInt(o.departureTime.split(":")[0] || "0", 10);
        if (params.departureWindow === "morning") return hour < 12;
        if (params.departureWindow === "afternoon") return hour >= 12 && hour < 18;
        if (params.departureWindow === "evening") return hour >= 18;
        return true;
      });
    }

    // Apply sorting
    if (params.sort === "cheapest") {
      offers.sort((a, b) => a.price.totalInr - b.price.totalInr);
    } else if (params.sort === "fastest") {
      offers.sort((a, b) => a.duration.localeCompare(b.duration));
    } else if (params.sort === "earliest") {
      offers.sort((a, b) => a.departureTime.localeCompare(b.departureTime));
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
    const date = parts.slice(6).join("-") || new Date().toISOString().split("T")[0]!;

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
    baseDate: string
  ): Promise<Record<string, number>> {
    const result: Record<string, number> = {};
    const base = new Date(baseDate);

    // Baseline fare
    const baseSchedule =
      DEMO_FLIGHT_SCHEDULES.find(
        (s) => s.origin === origin && s.destination === destination
      ) || DEMO_FLIGHT_SCHEDULES[0]!;

    const baseInr = baseSchedule.basePriceInr;

    // Generate +/- 3 days with realistic fare variance
    for (let offset = -3; offset <= 3; offset++) {
      const d = new Date(base);
      d.setDate(d.getDate() + offset);
      const dateStr = d.toISOString().split("T")[0]!;

      // Deterministic multiplier per day
      const dayMultiplier = 1 + (Math.abs(offset * 7 + (d.getDate() % 5)) % 6) * 0.05;
      result[dateStr] = Math.round(baseInr * dayMultiplier);
    }

    return result;
  }
}
