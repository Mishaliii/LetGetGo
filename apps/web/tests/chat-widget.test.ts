import React from "react";
import { describe, it, expect, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { ChatWidget } from "../components/chat-widget";
import {
  buildLocalChatFallback,
  checkWebChatRateLimit,
  scrubChatPii,
  type WebGroundingBundle
} from "../lib/chat-grounding";

vi.mock("next/navigation", () => ({
  usePathname: () => "/destinations/munnar"
}));

const SAMPLE_BUNDLE: WebGroundingBundle = {
  stays_is_demo: true,
  packages_is_demo: true,
  transfers_is_demo: true,
  destinations: [
    {
      slug: "munnar",
      name: "Munnar",
      district: "Idukki",
      tagline: "High-altitude tea estates",
      best_time_to_visit: "September to March"
    }
  ],
  places: [
    {
      slug: "eravikulam-national-park",
      destination_slug: "munnar",
      destination: "Munnar",
      name: "Eravikulam National Park",
      place_type: "attraction",
      description: "Protected shola grassland sanctuary for Nilgiri Tahr.",
      opening_hours: null,
      opening_hours_verified: false
    },
    {
      slug: "tea-kitchen",
      destination_slug: "munnar",
      destination: "Munnar",
      name: "Cardamom Kitchen",
      place_type: "food_spot",
      cuisine: "Kerala vegetarian",
      signature_dishes: "Appam and Stew",
      price_band: "₹200 – ₹450 per person (Editor estimate)",
      description: "Local tea hillside eatery."
    }
  ],
  stays: [
    {
      slug: "sample-tea-cottage",
      name: "Sample Tea Estate Cottage",
      destination: "Munnar",
      destination_slug: "munnar",
      area: "Pallivasal",
      property_type: "Cottage",
      price_inr_per_night: 5500,
      is_demo: true,
      summary: "Sample hillside stay."
    }
  ],
  transfers: [
    {
      slug: "cok-munnar",
      origin: "Cochin International Airport (COK)",
      destination: "Munnar",
      destination_slug: "munnar",
      distance_km: 110,
      sedan_inr: 4200,
      innova_inr: 5800,
      is_demo: true
    }
  ],
  packages: [
    {
      id: "pkg-munnar-1",
      title: "Munnar Tea Gardens Escape",
      destination: "Munnar",
      destination_slug: "munnar",
      duration: "3 Days / 2 Nights",
      price_text: "₹ 8,999 Sample",
      description: "Guided estate walks and viewpoints.",
      targetUrl: "/packages?loc=munnar",
      is_demo: true
    }
  ]
};

describe("Slice D9 / D9b: Public ChatWidget, Formatting & Intent-Scoped Grounding", () => {
  it("renders ChatWidget floating bubble as 'Kerala Assistant' positioned cleanly above mobile WhatsApp without raw hex or emojis", () => {
    const html = renderToString(React.createElement(ChatWidget));
    expect(html).toContain('data-testid="chat-widget-bubble"');
    expect(html).toContain("Open Kerala travel assistant");
    expect(html).toContain("Kerala Assistant");
    expect(html).not.toContain("Travel AI");
    expect(html).toContain("bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))]");
    expect(html).toContain("md:bottom-6");
    expect(html).not.toMatch(/#[0-9a-fA-F]{3,6}/);
  });

  it("scrubs PII (emails, phones, cards, booking refs) before logging or LLM calls", () => {
    const cleaned = scrubChatPii(
      "Contact john.doe@example.com or +91 9876543210 about LGG-2026-8844"
    );
    expect(cleaned).not.toContain("john.doe@example.com");
    expect(cleaned).not.toContain("9876543210");
    expect(cleaned).not.toContain("LGG-2026-8844");
    expect(cleaned).toContain("[EMAIL]");
    expect(cleaned).toContain("[PHONE]");
    expect(cleaned).toContain("[REF]");
  });

  it("formats Dish lists with ', ' spacing, strips stray leading dots, and enforces block structure", () => {
    const bugBundle: WebGroundingBundle = {
      ...SAMPLE_BUNDLE,
      places: [
        ...SAMPLE_BUNDLE.places,
        {
          slug: "saravana-bhavan-munnar",
          destination_slug: "munnar",
          destination: "Munnar",
          name: "Saravana Bhavan Munnar",
          place_type: "food_spot",
          area: "Munnar",
          cuisine: "South Indian Vegetarian",
          signature_dishes: "Ghee Roast Dosa,Filter Coffee,Kerala Sadhya Thali",
          price_band: "Budget (₹100–₹250)",
          description: "Vegetarian eatery serving morning travellers. TODO(content): Verify menu."
        }
      ]
    };
    const res = buildLocalChatFallback("food spots in Munnar", bugBundle);
    expect(res.reply).toContain("**Saravana Bhavan Munnar**");
    expect(res.reply).toContain("Dishes: Ghee Roast Dosa, Filter Coffee, Kerala Sadhya Thali");
    expect(res.reply).not.toContain(". Cuisine");
    expect(res.reply).not.toContain("\n. ");
    expect(res.reply).not.toContain("TODO(content)");
    expect(res.reply).toContain("Editor estimate");
  });

  it("enforces intent-strict retrieval: (a) food spots only, (b) attractions only, (c) See & Eat groups, (d) 0 food spots shows WhatsApp with no padding", () => {
    const strictBundle: WebGroundingBundle = {
      ...SAMPLE_BUNDLE,
      destinations: [
        ...SAMPLE_BUNDLE.destinations,
        { slug: "kovalam", name: "Kovalam", district: "Thiruvananthapuram", tagline: "Coastal bays" }
      ],
      places: [
        ...SAMPLE_BUNDLE.places,
        {
          slug: "mattupetty-dam",
          destination_slug: "munnar",
          destination: "Munnar",
          name: "Mattupetty Dam",
          place_type: "attraction",
          area: "Mattupetty Road",
          description: "Gravity reservoir surrounded by tea plantations."
        },
        {
          slug: "lighthouse-beach-kovalam",
          destination_slug: "kovalam",
          destination: "Kovalam",
          name: "Vizhinjam Lighthouse",
          place_type: "attraction",
          area: "Lighthouse Beach",
          description: "Coastal lighthouse above rocky cove."
        }
      ]
    };

    // (a) food spots in Munnar -> only food_spot rows (no attractions, stays, or transfers) + shortfall message
    const aRes = buildLocalChatFallback("food spots in Munnar", strictBundle);
    expect(aRes.reply).toContain("Cardamom Kitchen");
    expect(aRes.reply).not.toContain("Eravikulam National Park");
    expect(aRes.reply).not.toContain("Sample Tea Estate Cottage");
    expect(aRes.reply).not.toContain("COK");
    expect(aRes.reply).toContain("I have 1 food spot for Munnar so far");
    expect(aRes.meta.whatsapp_handoff?.url).toContain("https://wa.me/");
    expect(aRes.meta.sources).toHaveLength(1);

    // (b) places to see in Munnar -> only attractions
    const bRes = buildLocalChatFallback("places to see in Munnar", strictBundle);
    expect(bRes.reply).toContain("Eravikulam National Park");
    expect(bRes.reply).toContain("Mattupetty Dam");
    expect(bRes.reply).not.toContain("Cardamom Kitchen");
    expect(bRes.reply).not.toContain("Sample Tea Estate Cottage");

    // (c) places to see and eat in Munnar -> See and Eat groups
    const cRes = buildLocalChatFallback("places to see and eat in Munnar", strictBundle);
    expect(cRes.reply).toContain("See\n");
    expect(cRes.reply).toContain("Eat\n");
    expect(cRes.reply).toContain("Eravikulam National Park");
    expect(cRes.reply).toContain("Cardamom Kitchen");
    expect(cRes.meta.sources.length).toBeLessThanOrEqual(4);

    // (d) Kovalam has 0 food spots -> honest 0 message + WhatsApp button, zero padding with lighthouse/stays
    const dRes = buildLocalChatFallback("food spots in Kovalam", strictBundle);
    expect(dRes.reply).toContain("don't have any food spots for Kovalam");
    expect(dRes.reply).not.toContain("Vizhinjam Lighthouse");
    expect(dRes.meta.sources).toHaveLength(0);
    expect(dRes.meta.whatsapp_handoff?.url).toContain("https://wa.me/");
  });

  it("returns DB-grounded answers with Sample labels and source chips, and 'I don't have that yet' + WhatsApp when missing", () => {
    const stayRes = buildLocalChatFallback(
      "Show me stays in Munnar with prices",
      SAMPLE_BUNDLE
    );
    expect(stayRes.reply).toContain("**Sample Tea Estate Cottage**");
    expect(stayRes.reply).toContain("5,500");
    expect(stayRes.reply).toContain("Sample");
    expect(stayRes.meta.sources[0]?.type).toBe("stay");
    expect(stayRes.meta.sources[0]?.href).toBe("/stays/sample-tea-cottage");

    const missingRes = buildLocalChatFallback(
      "Hotels in Switzerland next week",
      SAMPLE_BUNDLE
    );
    expect(missingRes.reply).toContain("I don't have that yet");
    expect(missingRes.meta.is_not_found).toBe(true);
    expect(missingRes.meta.sources).toHaveLength(0);
    expect(missingRes.meta.whatsapp_handoff?.url).toContain("https://wa.me/");
    expect(missingRes.meta.whatsapp_handoff?.message).toContain("Switzerland");
  });

  it("enforces per-user sliding-window rate limits in Next.js proxy", () => {
    const uniqueKey = `test-user-${Date.now()}`;
    expect(checkWebChatRateLimit(uniqueKey, 2).allowed).toBe(true);
    expect(checkWebChatRateLimit(uniqueKey, 2).allowed).toBe(true);
    const blocked = checkWebChatRateLimit(uniqueKey, 2);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
  });
});
