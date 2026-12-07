import type { FlightProvider } from "./types";
import { DemoFlightProvider } from "./demo-provider";
import { PartnerFlightProvider } from "./partner-provider";

export * from "./types";
export * from "./dates";
export * from "./filters";
export * from "./demo-provider";
export * from "./partner-provider";
export * from "../seed/demo/flights";

/**
 * Resolves the configured FlightProvider based on environment variables.
 * Enforces AGENTS.md §3b:
 * 1. Demo mode selected by env (FLIGHT_PROVIDER=demo)
 * 2. Production build refuses to start with demo unless ALLOW_DEMO_IN_PRODUCTION=true
 * 3. Returns null if unconfigured or disabled, triggering "Search through our partner" state without invented fares.
 */
export function getFlightProvider(): FlightProvider | null {
  const provider = (process.env["FLIGHT_PROVIDER"] || "demo").toLowerCase();
  const isProduction = process.env["NODE_ENV"] === "production";
  const allowDemoInProd = process.env["ALLOW_DEMO_IN_PRODUCTION"] === "true";

  if (provider === "demo") {
    if (isProduction && !allowDemoInProd) {
      throw new Error(
        "AGENTS.md §3b Violation: A production build refuses to run with FLIGHT_PROVIDER=demo unless ALLOW_DEMO_IN_PRODUCTION=true is explicitly set by the owner."
      );
    }
    return new DemoFlightProvider();
  }

  if (provider === "partner") {
    return new PartnerFlightProvider();
  }

  return null;
}
