import { describe, it, expect } from "vitest";
import { buildWhatsAppUrl, normalizeE164 } from "../src/index";

describe("WhatsApp Utilities", () => {
  it("normalizes phone numbers to pure digits without plus or special chars", () => {
    expect(normalizeE164("+91 94000 00000")).toBe("919400000000");
    expect(normalizeE164("+91-944-700-1122")).toBe("919447001122");
    expect(normalizeE164("919447001122")).toBe("919447001122");
  });

  it("builds a properly encoded wa.me URL with contextual message", () => {
    const url = buildWhatsAppUrl({
      phoneNumber: "+919400000000",
      message: "Enquiry for Cochin Airport to Munnar transfer on 25-Nov"
    });

    expect(url).toBe(
      "https://wa.me/919400000000?text=Enquiry%20for%20Cochin%20Airport%20to%20Munnar%20transfer%20on%2025-Nov"
    );
  });
});
