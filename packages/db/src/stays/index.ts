import type { HotelProvider } from "./types";
import { DemoHotelProvider } from "./demo-provider";
import { PartnerHotelProvider } from "./partner-provider";
import { CatalogueHotelProvider } from "./catalogue-provider";

export * from "./types";
export * from "./filters";
export * from "./demo-provider";
export * from "./partner-provider";
export * from "./catalogue-provider";
export * from "../seed/demo/stays";

/**
 * Resolves the configured HotelProvider based on environment variables.
 * Enforces AGENTS.md §3b:
 * 1. Demo mode selected by env (HOTEL_PROVIDER=demo)
 * 2. Production build refuses to start with demo unless ALLOW_DEMO_IN_PRODUCTION=true
 * 3. Returns null if unconfigured or disabled, triggering "Search through our partner" state without invented fares.
 */
export function getHotelProvider(): HotelProvider | null {
  const provider = (process.env["HOTEL_PROVIDER"] || "demo").toLowerCase();
  const isProduction = process.env["NODE_ENV"] === "production";
  const allowDemoInProd = process.env["ALLOW_DEMO_IN_PRODUCTION"] === "true";

  if (provider === "demo") {
    if (isProduction && !allowDemoInProd) {
      throw new Error(
        "AGENTS.md §3b Violation: A production build refuses to run with HOTEL_PROVIDER=demo unless ALLOW_DEMO_IN_PRODUCTION=true is explicitly set by the owner."
      );
    }
    return new DemoHotelProvider();
  }

  if (provider === "partner") {
    return new PartnerHotelProvider();
  }

  if (provider === "catalogue") {
    return new CatalogueHotelProvider();
  }

  return null;
}
