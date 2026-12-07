# Legacy Site Migration & Screen Mapping

This document tracks the visual, component, and UX migration from the `legacy/` reference templates and the lead's reference screenshots into the modern Next.js App Router build (`apps/web`).

---

## Reference screens

Mapping from the lead's reference screenshots (`docs/reference/lead-screens/`) to application routes and layouts:

| Reference Screen | Target Route | Layout & UX Reference |
|---|---|---|
| `01-home` (`01-home-1.png`, `01-home-2.png`, `01-home-3.png`) | `/` | White page hero: top corner bar ("Create Trip with AI" gradient pill on left; EN, currency INR, My Profile on right); logo beside single AI search input with round "go" button; "Near By" dropdown with database places and from-prices; offers carousel; sections with category chips on right (Packages, Stays, Transfers/Cars, Flights); photo collage; promo banner; 5-column gradient footer; 3 SEO text blocks; gradient CTA band; About tab row; navy bottom bar with social icons. |
| `02-package-detail` (`02-package-detail-1.png`) | `/packages/[slug]` | Sub-page header with logo, search pill, Post, Alert, Trips, Login pill; destination and date range strip; thumbnail photo gallery; Price Details booking card with "Book now"; tabbed content: Overview, Itinerary, Inclusions, Exclusions, Policies, Location. |
| `03-train-results` (`03-train-results-1.png`) | Shared results layout (`/flights/results`, `/stays`) | Category pills bar (Flights, Stays, Transfers, Packages, Group Trips, Plan a trip); search filter bar; date fare calendar strip; sort pills (Cheapest, Fastest, Direct Only, Reset); result cards with item details and Book Now; right summary details panel ("Select an item to view price details"). |
| `04-flight-results` (`04-flight-results-1.png`) | `/flights/results` | One Way / Round Trip toggle; filter sidebar (airlines, price range slider, stops, reset); result cards with departure/arrival times, duration, stops, fare, and Book Now / Details buttons. |
| `05-car-booking-payment` (`05-car-booking-payment-1.png`) | `/transfers/[route]/book` | Booking Details summary card with terms agreement checkbox; Choose Payment Method panel (Credit/Debit Card, UPI, Net Banking, Wallet); Razorpay Checkout overlay in live mode; disabled sample in demo mode; interactive route map below. |
| `06-trip-with-ai` (`06-trip-with-ai-1.png`) | `/plan` | Full-bleed brand gradient background (`--gradient-brand`); headline "Trip with AI" with line icon (no rocket emoji); email notification input with consent checkbox for pre-launch, transitioning to the interactive AI day-by-day planner. |

---

## Legacy Customer Pages Migration

Mapping from the visual reference files in `legacy/` to the modern Next.js routes:

| Legacy Source File | Modern Route | Components & Layout | Data Sources | Status |
|---|---|---|---|---|
| `legacy/leegetgo home/index.html` | `apps/web/app/page.tsx` | White hero, logo + AI search input + round go button, Near By dropdown, offers carousel, categorized section rows with chips, photo collage, gradient footer, SEO blocks, CTA band. | Intent Router (`/api/intent`), Supabase destinations & transfers. | migrated |
| `legacy/letgetgo-flight/index.html` | `apps/web/app/flights/page.tsx` | Sub-page header, category pills row, navy-to-red gradient search band (`One way`, `Round Trip`, `Multicity`), Explore Kerala two-image header row, intro + travel notice + MapLibre map, Travel Advice 4 cards, Kerala guide carousels with Prev/Next arrows, single Kerala Airport Gateways row (no prices). | `FlightProvider` (`demo` / `partner`), Supabase published `destinations` & `SAMPLE_PACKAGE_CARDS` (`Sample`). | migrated |
| `legacy/letgetgo-flight2/flights.html` (`legacy/letgetgo fight details/flight-details.html`) | `apps/web/app/flights/results/page.tsx` | Filter sidebar (`Filters` / `Reset All`, `Departure` 24h grid, `Stop` `0 Stop`/`1 Stop`/`2 Stop`, dynamic INR `Price` slider, dynamic `Preferred Airlines` checkboxes; hides unsupported filters), `Fare Calendar` strip, `Sort By` (`Departure`, `Duration`, `Arrival`, `Price`, `Recommended`), legacy result cards (`BOOK`, no EMI/logo/invented claims), expandable `Flight Details` 4 tabs (`Flight Information`, `Fare Details`, `Baggage Rules`, `Cancellation Rules`). | `FlightProvider` interface with URL query param state (`replaceState` + `popstate`). | migrated |
| `legacy/letgetgo-flight3/flight-details.html` | `apps/web/app/flights/[offer]/page.tsx` | Flight information tabs (flight details, fare rules, baggage allowance, cancellation policy), fare breakdown summary panel, share panel. | `FlightProvider` offer lookup. | not migrated |
| `legacy/letgetgo-flight4/booking.html` (`legacy/letgetgo-flightbooking/booking.html`) | `apps/web/app/flights/[offer]/book/page.tsx` | Single-page legacy layout: top `FlightSearchBand`, left column Ticket Details (`Baggage and Fare Rules` link, no airline logos), Traveller Details (`Passenger N (Adult)`, Male/Female radios, empty non-sample placeholders, optional frequent flyer toggle, provider check-in baggage block), Contact Details (E.164 phone + inline Zod validation), optional provider-supplied Fare Options (`Basic`/`Standard`/`Premium` hidden unless returned), right column `Fare Summary` (`Sample` in demo, plain terms + seller disclosure), `Share this deal` copy-link, and 3 true LetGetGo statements. | `FlightProvider` offer lookup & `/flights/confirmation` demo flow. | migrated |
| `legacy/letgetgo-accomodation/accomodation.html` (`legacy/letgetgo-accommodation2/accomodation.html`) | `apps/web/app/stays/page.tsx` | Navy-to-red `Stays` search band (`Enter a hotel name or Destination`, check-in/out, blue `Search`), horizontal filter row (`Price/night` INR slider, `Property Type` pills, conditional `Guest rating`, `Location`, `More Filter` via `replaceState`), sort tabs (`Best Match`, `Lowest Price First`, `Distance`, `Top Viewed`; deal tab omitted), left result cards (`Sample`, `"No reviews yet"`, `Details` & `Book`), right MapLibre panel (`Open in Maps`, mobile `Map` toggle). | `HotelProvider` interface (`demo` / `catalogue` / `partner`). | migrated |
| `legacy/letgetgo-accommodation2/gallery1.html` (`legacy/letgetgo-accomodation/book-accomodation.html`) | `apps/web/app/stays/[hotel]/page.tsx` & `photos/page.tsx` | Search band, breadcrumb + "See all properties", factual badges, `.room_gallery` featured photo + thumbnail strip + keyboard lightbox `/photos`, sticky tabs (`Overviews`, `Rooms`, `Facilities`, `Guest Policies`, `Reviews`, `Map`), Haversine nearby landmarks + mini MapLibre map, conditional Wellness block, real/empty Reviews (`"No reviews yet"`), room filters & `Book` buttons. | `HotelProvider` + Supabase published `destinations`/`places` coordinates. | migrated |
| `Hotel Checkout Flow (book-accomodation.html)` | `apps/web/app/stays/[hotel]/book/page.tsx` | Single-page checkout with readable dates, inline Zod validation, itemized INR breakdown (`Sample` in demo), seller disclosure, plain cancellation terms acceptance, disabled Razorpay preview with zero card fields; demo simulation closing screen (`/stays/confirmation`) and real authenticated booking request submission (`support_tickets`). | `HotelProvider` + Supabase `support_tickets` (request mode). | migrated |

---

## New Application Pages (Modern Stack)

Pages not present in the legacy archive but built with the same brand tokens, layout conventions, and component library:

| New Route | Purpose & Components | Data & Status | Status |
|---|---|---|---|
| `/transfers` | Verified fixed-price Kerala airport & inter-city routes, vehicle selector, route fare breakdown. | Live Supabase `transfer_routes` & `transfer_prices`. | migrated |
| `/transfers/[route]/book` | Transfer booking request, date/time picker, passenger count, terms agreement, ops confirmation timeline. | Booking engine (`/bookings/[id]`). | migrated |
| `/plan` | AI day-by-day itinerary planner, interactive MapLibre map, place cards, Save Trip flow. | FastAPI AI service + Supabase pgvector. | migrated |
| `/kerala` & `/kerala/[slug]` (`/destinations/[slug]`) | Field guide overview and detailed regional destination & place guides (overview, best time, road/rail/air reach, attractions, food spots with Editor estimates, stays, packages, transfers, MapLibre place pins, photo gallery, moderated reviews). | Supabase `destinations`, `places`, `place_media`, `reviews`, `transfer_routes`, `HotelProvider`. | migrated |
| `/design` | Component showcase: buttons, pills, cards, inputs, badges, breadcrumbs, search rows, fare panels. | Component library tests (`packages/ui`). | migrated |
| `/account` | Traveller portal: my bookings, saved trips, profile settings, booking timeline tracker. | Supabase Auth + RLS. | migrated |
| `/driver` | Driver portal: assigned trips, trip start/complete actions, availability schedule. | Supabase Auth + driver role check. | not migrated |
