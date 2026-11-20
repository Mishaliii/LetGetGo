# UI_CLONE_PLAN.md — Legacy UI & UX Clone Roadmap

## 1. Executive Summary & Lead Mandate (20 Nov 2026)
Following the lead decision recorded in `AGENTS.md` Section 0, the complete UI and UX of the legacy prototype (`legacy/`) is being cloned into the modern LetGetGo codebase (`apps/web`, `apps/admin`, `packages/ui`).

- **Visual & UX Truth:** The look, layout, spacing, components, and user flows match the legacy pages closely.
- **Scope Expansion:** Flights and hotels are formally in scope alongside verified ground transfers and Trip Space.
- **Brand Palette:** Legacy white background, navy `#042859`, red `#d32027`, blue `#0d6efd`, mid-blue `#386c99`, ink `#212529`, muted `#6c757d`, ground `#e8edf3`.
- **Typography:** Self-hosted Poppins (headings and body) and Quicksand (accents), plus Noto Sans Malayalam.
- **Search Experience:** Landing search features an AI intent router categorizing free text into flights, hotels, transfers, group trips, itineraries, or packages.
- **Data Integrity:** Real data only; zero fake prices, zero invented availability, and zero third-party copyright assets.

---

## 2. Legacy Page-to-Route Mapping

| Legacy Directory | Target Route in `apps/web` / `apps/admin` | Primary Purpose |
| :--- | :--- | :--- |
| `legacy/leegetgo home/` | `apps/web/app/page.tsx` | Landing page, AI intent search, category pills, deals |
| `legacy/letgetgo flight/` & `flight2/` | `apps/web/app/flights/page.tsx` | Flight search results with sticky filter sidebar |
| `legacy/letgetgo fight details/` | `apps/web/app/flights/[id]/page.tsx` | Multi-tab flight details, baggage, cancellation policy |
| `legacy/letgetgo-flightbooking/` | `apps/web/app/flights/book/page.tsx` | Passenger details, add-ons, sticky fare summary |
| `legacy/letgetgo-accomodation/` | `apps/web/app/hotels/page.tsx` | Hotel listings with filter sidebar (stars, price, amenities) |
| `legacy/letgetgo-accommodation2/` | `apps/web/app/hotels/[slug]/page.tsx` | Hotel photo gallery grid, room types, reviews, map |
| Hotel Checkout Flow | `apps/web/app/hotels/book/page.tsx` | Guest details, stay policy, room fare confirmation |
| Booking Checkout & Payment | `apps/web/app/checkout/page.tsx` | Unified Razorpay payment, UPI, confirmation receipt |
| `legacy/letgetgoadmin/` | `apps/admin/app/admin/*` | Ops dashboard, flight/hotel bookings, markups, promo codes |
| `legacy/supplier/` | `apps/admin/app/supplier/*` | Supplier portal for vehicle operators and hotel partners |

---

## 3. Implementation Roadmap: Slices C1 to C12

### Slice C1: UI Foundation & Legacy Design System (`feature/ui-foundation`)
- **Deliverables:**
  - `packages/ui/tokens.css` updated with legacy palette, rounded radii, and Poppins/Quicksand typography.
  - Core primitives: pill buttons (`btn-pill`), outlined pills, navy-to-red gradient search band, filter sidebar containers, result cards, tab bars, fare summary cards, and form inputs.
  - Header (logo, search pill, Post, Alert, Trips, Login pill), category pills bar, and legacy footer.
  - `/design` showcase route in `apps/web` demonstrating all primitives across 360px, 390px, 768px, and 1440px.

### Slice C2: Landing Page & AI Intent Router (`feature/ui-home-ai-search`)
- **Deliverables:**
  - Landing page rebuilt matching `legacy/leegetgo home/index.html`.
  - Hero search box with category selector tabs (Flights, Hotels, Transfers, Packages, Group Trips).
  - Free-text AI Search Intent Router connecting to `services/ai` intent endpoint.
  - Top Kerala destination highlights, trending flight/stay deals, and trust signals.

### Slice C3: Flight Search & Filters (`feature/ui-flight-search`)
- **Deliverables:**
  - Flight search query bar (origin, destination, departure/return dates, passengers, cabin class).
  - Sticky filter sidebar: stops (direct, 1 stop, 2+ stops), departure/arrival time windows, airline checklist, price range slider, refundable filter.
  - Client-side URL query state management.

### Slice C4: Flight Results Listing (`feature/ui-flight-results`)
- **Deliverables:**
  - Flight result card list matching `legacy/letgetgo flight/`.
  - Airline name & IATA code, flight duration, departure/arrival airports, stops badge.
  - Price display in integer paise formatted in INR with taxes included.
  - Sorting bar: Cheapest, Fastest, Earliest departure.
  - Empty, loading, and error states.

### Slice C5: Flight Details & Fare Rules (`feature/ui-flight-details`)
- **Deliverables:**
  - Flight details view matching `legacy/letgetgo fight details/`.
  - Multi-tab component:
    1. *Flight Information:* Detailed segment breakdown, layovers, aircraft info.
    2. *Baggage Allowance:* Cabin and check-in weight limits.
    3. *Fare Rules & Cancellation:* Clear refund terms, date-change fees.
    4. *Price Breakdown:* Base fare, partner taxes, and final total.

### Slice C6: Flight Booking & Passenger Checkout (`feature/ui-flight-booking`)
- **Deliverables:**
  - Checkout screen matching `legacy/letgetgo-flightbooking/`.
  - Passenger information forms with Zod validation (adults, children, infants).
  - Add-ons: seat preferences, extra baggage, meal requests.
  - Sticky right-rail fare summary with live total price.

### Slice C7: Hotel Listing & Filter Sidebar (`feature/ui-hotel-list`)
- **Deliverables:**
  - Hotel directory matching `legacy/letgetgo-accomodation/`.
  - Search bar: destination city/region, check-in/out dates, room and guest counts.
  - Filter sidebar: star ratings (1–5 stars), verified guest rating thresholds, amenities (Wi-Fi, pool, breakfast), price per night slider.
  - Hotel card listing with thumbnail carousel, location badge, verified amenities, and "from" price.

### Slice C8: Hotel Gallery & Room Selection (`feature/ui-hotel-details`)
- **Deliverables:**
  - Hotel detail page matching `legacy/letgetgo-accommodation2/`.
  - Editorial photo gallery grid with modal viewer.
  - Property description, house rules, check-in/out policies.
  - Room options comparison table (Deluxe, Suite, Standard) with cancellation terms and meal inclusions.
  - Location coordinates and MapLibre nearby points of interest.

### Slice C9: Hotel Booking Flow (`feature/ui-hotel-booking`)
- **Deliverables:**
  - Guest booking form for chosen room category.
  - Stay dates verification, guest contact details, estimated arrival time, special requests.
  - Price summary breakdown: room rates, applicable taxes, refundable security deposit.

### Slice C10: Unified Checkout & Payment Integration (`feature/ui-booking-checkout`)
- **Deliverables:**
  - Centralized checkout architecture handling Transfers, Flights, and Hotel reservations.
  - Razorpay payment modal with UPI, cards, and netbanking.
  - Webhook verification updating Supabase `bookings` and `payment_transactions`.
  - Booking confirmation screen with printable voucher, PDF download, and WhatsApp link.

### Slice C11: Admin Operations Portal Clone (`feature/ui-admin-clone`)
- **Deliverables:**
  - Rebuild `legacy/letgetgoadmin/` layout into `apps/admin`.
  - Ops Dashboard: Live queue of flight bookings, hotel reservations, transfers, and open inquiries.
  - Catalogue Markup Manager: partner margin rules, promo code creation, role-based access.

### Slice C12: Supplier Portal, Motion & Launch Verification (`feature/ui-supplier-polish`)
- **Deliverables:**
  - Rebuild `legacy/supplier/` for ground fleet and property operators.
  - Signature page motion and lively scroll transitions (Section 4).
  - Comprehensive Playwright test suite for critical booking paths.
  - Full responsive audit (360px, 390px, 768px, 1440px) with Lighthouse Mobile Performance ≥ 85 and Accessibility ≥ 95.

---

## 4. Governance & Constraints
1. **Never Touch `legacy/`:** Treated strictly as a read-only visual reference. Never edit or delete files within it.
2. **Never Commit Secrets:** `.env*` remains ignored; `.env.example` documents all required keys.
3. **One Branch Per Slice:** Each slice (`feature/ui-...`) branches from `develop` and opens a PR into `develop`.
4. **Definition of Done:** `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build` pass with zero errors.
