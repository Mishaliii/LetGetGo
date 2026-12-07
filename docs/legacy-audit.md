# Legacy Site Audit & Asset Classification

This document classifies every legacy asset, logo, text snippet, and media element from the `legacy/` reference folder according to `AGENTS.md` Sections 0, 1, 3, and 5.

**Core Rules:**
- `legacy/` is the visual and UX reference for the clone; it is NEVER edited or deleted.
- No third-party brand assets, logos, reviews, or prices are copied.
- Only company-owned assets and text are permitted in production code. Placeholders are clearly marked `TODO(content)`.

---

## 1. Asset & Media Classification

| Asset / Source Path | Classification | Status & Handling |
| :--- | :--- | :--- |
| `legacy/.../images/logo/logo.png` | `company-owned` / `TODO(content)` | Temporary logo placeholder placed in `public/images/logo.png`. Marked `TODO(content)` until final vector/high-res asset is delivered by the lead. |
| `dynamic-media-cdn.tripadvisor.com/*` | `third-party (banned)` | **Strictly Banned.** TripAdvisor images (hotel photos, traveler uploads) will not be used. Replaced with verified Kerala catalogue photos or empty/skeleton states. |
| `goibibo.ibcdn.com/*` | `third-party (banned)` | **Strictly Banned.** Goibibo airline logos and banner assets are banned. Replaced with standard text/IATA codes and line icons. |
| Ritz-Carlton, OYO, eDreams references | `third-party (banned)` | **Strictly Banned.** Third-party hotel chain and OTA names/logos are completely removed. |
| Airline logos (IndiGo, Air India, Emirates, etc.) | `third-party (banned)` | **Strictly Banned.** Per `AGENTS.md` §3b, airline names are rendered as clean text and IATA codes (e.g., `6E`, `AI`) unless a licensed partner API feed supplies logos. |
| `legacy/.../images/icons/social/*` | `company-owned` | Generic social icons (Facebook, Instagram, Twitter, LinkedIn) implemented using standard inline SVGs or Lucide icons. |
| OpenStreetMap place coordinates & map data (`scripts/import-osm-places.ts`, MapLibre map layers) | `licensed / ODbL 1.0` | **OpenStreetMap ODbL 1.0.** Draft place candidates imported from OpenStreetMap Overpass API include `source_note = "OpenStreetMap contributors, ODbL"` (no ratings, photos, or opening hours imported). Required public attribution on destination/place pages and map layers: `Map data OpenStreetMap contributors`. |

---

## 2. Text & Copy Classification

| Text Item / Component | Legacy Source | Classification | Action in New Stack |
| :--- | :--- | :--- | :--- |
| Brand Name ("LetGetGo") | `index.html`, `flights.html` | `company-owned` | Main brand name used across header, footer, metadata, and communications. |
| Currency & Locale ("USD \| EN \| My Profile") | `index.html` header-strip | `company-owned` | Replaced/adapted for Kerala-first domestic & NRI market (`INR / USD \| EN \| My Profile`). |
| Header Navigation ("Post", "Alert", "Trips", "Login") | `flights.html` nav | `company-owned` | Rebuilt as accessible interactive buttons with Lucide line icons. |
| Category Pills: "Flights", "Stays", "Transfers", "Packages", "Group Trips", "Plan a trip" | `flights.html` links row | `company-owned` | Adapted from legacy ("Flights", "Vacation Rentals", "Restaurants", "Book Bus", "Write Review"). "Trains" omitted per lead requirement. |
| Footer Links: "About us", "Popular destination", "top flights", "Popular bus", "info" | `index.html` footer | `company-owned` | Rebuilt matching legacy index footer structure exactly. |
| "Spread the Festivals Cheers!" | `legacy/.../index.html` | `third-party (banned)` | Promotional placeholder removed. |
| "Why book with eDreams?" | `legacy/.../flights.html` | `third-party (banned)` | Third-party promotional copy banned and removed. |
| Dummy traveler names ("Eg.stephen", "UK - 886") | `booking.html` | `third-party (banned)` | Replaced with semantic HTML placeholders (`e.g. Rahul Nair`, `+91 98460 00000`). |
| Invented Fares ("₹ 3,450", "₹ 12,999") | `flights.html` | `third-party (banned)` | Hardcoded fares strictly banned. The `/design` page uses `"₹ ----"` / `"Sample"`. Production uses live DB `transfer_prices` or partner feeds. |

---

## 3. Brand Color Tokens & Gradients

The legacy stylesheet (`legacy/leegetgo home/letgetgo.gtcsmartshop.com/scss/styles.css`) defines:
- Navy: `#042859`
- Red: `#d32027`
- Blue (Search Action): `#0d6efd`
- Mid-blue: `#386c99`
- Ink: `#212529`
- Muted: `#6c757d`
- Line: `#e6e6e6`
- Ground: `#e8edf3`
- White: `#ffffff`
- Gradient Token: `linear-gradient(90deg, #042859 14.23%, #386c99 50.96%, #d32027 87.69%)`

All tokens are classified as `company-owned` and standardized in `packages/ui/tokens.css`.
