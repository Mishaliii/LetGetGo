# LetGetGo: Page Specifications

All routes follow AGENTS.md §0, §0b, §0c, §3, §3b, and USER_FLOWS.md. Canonical stay route is /stays with /hotels redirecting permanently to /stays.

## 2.1 Landing Page (/) — Reference: 01-home-1.png, 01-home-2.png, 01-home-3.png
* **Components:** Top utility bar (left: gradient "Create Trip with AI" pill linking to /plan; right: EN, INR, My Profile), white hero (LetGetGo logo beside one "Where to?" AI search input + round "go" button + "Near By" dropdown with DB "from" prices only when present), "Check Out Your Offers" carousel (hidden if empty; labelled placeholders until real offers exist), category-chipped sections (Packages by location, Hotels by category -> /stays, Cars as Transfers, Flight trips; Trains and Cruise hidden), 3-photo collage (TODO(content) placeholders), promo band ("Experience Flight's and Hotel Booking with LetGetGo"), gradient 5-column footer, 3 SEO blocks (TODO(content)), gradient CTA band (input + Submit), About tab row, navy bottom social bar, and persistent mobile WhatsApp button.
* **Data read:** Supabase destinations, packages, transfer_routes/transfer_prices, active offers (if any), FlightProvider/HotelProvider (demo sample rows when enabled), and POST /api/intent.
* **States:**
  * **Loading:** Search "go" spinner + card/dropdown skeleton shimmer.
  * **Empty:** "Near By" omits price when unset; "Check Out Your Offers" hidden when no offers exist; low-confidence/unknown AI search opens 2–3 suggested page choices.
  * **Error:** AI timeout falls back to keyword intent rules; DB read failure shows retry state without crashing.
  * **Success:** Redirects to matched route (/flights, /stays, /transfers/[route], /plan, /packages, /trip/new, /kerala/[slug]) with fields prefilled.
* **Sign-in point:** Guest browse/search; sign-in requested only at My Profile / Login or booking/save/trip creation steps.
* **Back behaviour:** Browser Back restores / state; closing "Near By" or suggestion overlay restores exact scroll position.
* **Next-step offer after booking:** Not a booking completion page (entry/routing route only).
* **Reference replacements:** Replace USD with INR; replace Paris, New York, Tokyo, Dubai with Kerala places; remove "We Price Match", "Holiday Deal Discount", "24/7 customer support", "hundreds of airlines"; remove lorem ipsum, "LetGetGo....?", emojis, stock photos, and third-party names; fix footer "Tranks" typo and duplicate "Privacy Policy" link; link only to existing routes.

## 2.2 Destination Guide (/kerala & /kerala/[slug])
* **Components:** Sub-page Header (logo, small search pill, Post and Alert hidden or "Coming soon", Trips, gradient Login pill), CategoryPills (Flights -> /flights, Hotels -> /stays, Cars -> /transfers, Destinations -> /kerala, with Trains, Cruise, and Flight + Hotel hidden or "Coming soon"; Packages, Group Trips, and Plan a trip reached via home sections, header/links, or /plan and /packages rather than category pills), Breadcrumb / mobile back arrow, destination hero (TODO(content) placeholder until owned/licensed image exists), legacy destination guide sections (Explore, Travel Advice, Essential, Great For, MapLibre GL map), Places module tabs (Attractions, Food, Photos, Videos, Reviews), suggested transfers/stays, Footer, persistent mobile WhatsApp CTA.
* **Data read:** Published destinations, places, place_media, place_ratings view (published aggregates only), reviews, and active transfer_routes / transfer_prices from Supabase.
* **States:**
  * **Loading:** Section, tab, and MapLibre skeleton shimmer.
  * **Empty:** "No reviews yet" (with zero stars) when 0 published reviews exist; TODO(content) empty state when no places/media exist yet.
  * **Error:** Unpublished destination slug renders 404/recovery card linking to /kerala and /; map error degrades gracefully.
  * **Success:** Renders published Kerala guide, MapLibre pins, real DB transfer fares (or "Ask for a quote"), and Places tabs.
* **Sign-in point:** Guest browse; sign-in required to write a review, upload media, save a plan, or request a transfer.
* **Back behaviour:** Desktop breadcrumb and mobile back arrow (Home > Kerala > [Destination]) synced with browser Back and URL tab query (?tab=attractions).
* **Next-step offer after booking:** Not a booking completion page (routes to /kerala/[destination]/[place], /plan, /transfers, or /stays).

## 2.3 Package Detail (/packages/[slug]) — Reference: 02-package-detail-1.png
* **Components:** Sub-page Header (logo, small search pill, Post and Alert hidden or "Coming soon", Trips, gradient Login pill), CategoryPills (Flights, Hotels -> /stays, Cars -> /transfers, Destinations -> /kerala, with Trains, Cruise, and Flight + Hotel hidden or "Coming soon"), Breadcrumb, destination + start date + end date search/selection row, main photo + thumbnail gallery (labelled placeholders until owned/licensed photos exist), sticky Price Details card with total INR price (DB price or "Ask for a quote") and primary "Book now" pill button, TabRow (Overview, Itinerary, Inclusions, Exclusions, Policies, Location with MapLibre map), enquiry/booking drawer or route, Footer, mobile WhatsApp button.
* **Data read:** Published packages, linked places, transfer_prices, and package_media from Supabase.
* **States:**
  * **Loading:** Gallery, tab panel, and Price Details skeleton shimmer.
  * **Empty:** Missing gallery images render labelled placeholders; unpriced custom packages show "Ask for a quote".
  * **Error:** Unknown/unpublished [slug] renders 404/recovery card linking to /packages.
  * **Success:** Displays package tabs, MapLibre location pin, plain cancellation/refund policy, and enquiry/booking action.
* **Sign-in point:** Required when submitting "Book now" / package enquiry; returns with dates/guests preserved.
* **Back behaviour:** Selected dates and active tab stored in URL; breadcrumb/mobile back arrow returns to /packages.
* **Next-step offer after booking:** On /bookings/[id], offers Add to Trip Space and Share with the group.

## 2.4 Shared Results Layout & Flight Results (/flights, /flights/results, /stays) — Reference: 03-train-results-1.png & 04-flight-results-1.png
* **Components:** Sub-page Header (Post and Alert hidden or "Coming soon"), CategoryPills (Flights -> /flights, Hotels -> /stays, Cars -> /transfers, Destinations -> /kerala, with Trains, Cruise, and Flight + Hotel hidden or "Coming soon"), gradient search band (One Way / Round Trip toggle, From/To, native dates, passengers), date strip with fares (only when returned by provider; labelled "Sample" in demo mode), sort bar (Cheapest, Fastest, Direct Only, Reset), FilterSidebarGroup (airlines as text + IATA code, price range in INR, stops, departure window, reset), result rows on #e8edf3 ground with "Book Now" and "Details" actions, desktop right-hand summary/selection panel ("Select a flight/stay to view price details" when none selected), visible "Demo data: not real fares or availability" banner and "Sample" price labels when FLIGHT_PROVIDER=demo or HOTEL_PROVIDER=demo, Footer, mobile WhatsApp button.
* **Data read:** FlightProvider (FLIGHT_PROVIDER=demo from packages/db/seed/demo/ now; partner later) and HotelProvider (HOTEL_PROVIDER=demo from is_demo = true rows now; catalogue / partner later).
* **States:**
  * **Loading:** Skeleton shimmer rows and filter placeholders.
  * **Empty:** Real mode without configured provider displays "Search through our partner" with zero invented fares; 0 search matches suggest nearest dates or filter reset.
  * **Error:** Provider/query error banner with retry option.
  * **Success:** Filterable, URL-synced results with "Sample" labels in demo mode.
* **Sign-in point:** None required to search, filter, or compare.
* **Back behaviour:** All query inputs, filters, sort order, and selected date live in URL parameters so Back, Forward, refresh, and shared links restore exact state.
* **Next-step offer after booking:** Handed off to /flights/[offer] -> /flights/[offer]/book (or /stays/[hotel] -> /stays/[hotel]/book) -> /bookings/[id].
* **Reference replacements:** Replace IndiGo, Air India, SpiceJet, Vistara, Go First, Eurostar, Thalys, Royal Caribbean, MSC, and real hotel chains with fictional "Sample Air" / IATA codes and invented demo hotel names; convert USD to INR; remove unbacked "unbeatable deals" / "We Price Match" claims.

## 2.5 Flight Details (/flights/[offer]) & Stay Details + Gallery (/stays/[hotel], /stays/[hotel]/photos)
* **Components:** Sub-page Header, Breadcrumb / mobile back arrow, TabRow (for flights: flight info, fare details, baggage, plain cancellation terms; for stays: overview, room/stay options, amenities, plain cancellation terms, link to /stays/[hotel]/photos gallery/lightbox), FareSummaryPanel (total in INR + seller disclosure; "Sample" label in demo mode), Demo data: not real fares or availability banner when in demo mode, Footer, mobile WhatsApp button.
* **Data read:** FlightProvider offer by ID or HotelProvider property/media/rates by slug (packages/db/seed/demo/ / is_demo = true in demo mode).
* **States:**
  * **Loading:** Detail & gallery skeleton shimmer.
  * **Empty:** Expired flight offer (~15 min) or missing stay photos (TODO(content) / placeholder artwork; no third-party Ritz-Carlton/OYO/Tripadvisor/stock photos).
  * **Error:** Invalid offer/slug recovery card linking back to results.
  * **Success:** Shows total fare, plain cancellation terms, seller identity, and booking button.
* **Sign-in point:** Triggered when proceeding to booking.
* **Back behaviour:** Closing gallery or pressing Back preserves scroll/filter context.
* **Next-step offer after booking:** Proceeds to /flights/[offer]/book or /stays/[hotel]/book.

## 2.6 Booking & Payment (/transfers/[route]/book, /flights/[offer]/book, /stays/[hotel]/book, /bookings/[id]) — Reference: 05-car-booking-payment-1.png
* **Components:** Sub-page Header, Breadcrumb / mobile back arrow, calm static layout (no decorative or scroll motion), Booking Details card (minimal Zod form, E.164 phone, DPDP marketing consent unchecked by default, mandatory plain cancellation/refund terms checkbox, seller disclosure), Choose Payment Method panel (never collects card, CVV, or bank fields on our page; disabled sample in demo mode; Razorpay Checkout overlay on /bookings/[id] after ops confirmation for real transfers), MapLibre map below booking details, and contextual "Next step" offer panel on /bookings/[id].
* **Data read:** Server-verified transfer_prices snapshot or FlightProvider/HotelProvider offer re-checked on load, profiles, and unified bookings record.
* **States:**
  * **Loading:** Idempotent submission state.
  * **Empty:** Expired offer or missing booking/selection links back to search/account.
  * **Error:** Inline Zod validation messages, explicit fare-change notice with "Continue" button (never silent price change), or payment/cancellation error.
  * **Success:** Demo mode ends on a demo confirmation state on /bookings/[id] with no payment; real mode tracks Requested -> Confirmed by ops -> Paid -> Driver assigned -> Completed.
* **Sign-in point:** Required before creating a booking; returns with form draft intact.
* **Back behaviour:** Auto-saved draft; leaving a half-done booking prompts once ("Keep your details for later?" — Keep / Discard); idempotency key prevents duplicate bookings on Back/refresh; closing Razorpay/cancel overlays returns to exact scroll position.
* **Next-step offer after booking:** Flight booked -> arrival airport transfer at flight arrival time (route & time pre-filled); Stay booked -> transfer to stay -> Add to Trip Space; Transfer completed -> stay near destination or plan next day; Any booking -> Add to Trip Space & Share with group.

## 2.7 Trip with AI / AI Planner (/plan) — Reference: 06-trip-with-ai-1.png
* **Components:** Sub-page Header, CategoryPills, full brand-gradient page background, line icon (replaces rocket emoji), streaming day-by-day itinerary timeline grounded strictly in database place_ids, MapLibre route map, editable days, DB-sourced budget summary (estimates labelled as estimates), Save, Share, and Add transfer actions (or "Coming soon" email capture with DPDP consent checkbox when planner is pre-launch), Footer.
* **Data read:** Streaming response from services/ai (LLMClient constrained to existing Supabase places, stays, transfer_routes, packages) + Supabase catalogue prices.
* **States:**
  * **Loading:** Streaming generation with skeleton shimmer.
  * **Empty:** Prompted planner or manual edit start.
  * **Error:** Model timeout/rate-limit/spend-cap fallback allowing manual editing and partial plan save.
  * **Success:** Validated itinerary with source citations, edit controls, and save/share actions.
* **Sign-in point:** Required to Save plan (or create Trip Space from plan).
* **Back behaviour:** Typed prompt and edits preserved in URL/draft state across sign-in and Back navigation.
* **Next-step offer after booking:** Saved plan offers Request transfers for this plan (routes pre-filled), See stays, and Create Trip Space.

## 2.8 Transfers (/transfers, /transfers/[route]), Packages (/packages), Group Trip Space (/trip/new, /trip/[id], /trip/join/[token]), Account (/account, /sign-in, /sign-up, /auth/callback), Driver (/driver), Journal & Legal (/journal, /terms, /privacy, /cancellation)
* **Components:** Unified legacy tokens (#042859, #d32027, #0d6efd, #386c99, #212529, #6c757d, #e6e6e6, #e8edf3, #ffffff, --gradient-brand), self-hosted Poppins, Quicksand, and Noto Sans Malayalam (font-display: swap), Breadcrumb / mobile back arrow, MapLibre GL maps, Trip Space tabs (shared itinerary, polls, integer-paise expense splits, settle-up records without moving money, checklist, attached bookings, hashed expiring invites), /account unified bookings/plans/trips, /driver assignments & status updates, and legal pages with company-approved text only (TODO(content) until supplied).
* **Data read:** Supabase tables (transfer_routes, transfer_prices, packages, trips, trip_members, trip_polls, trip_expenses, trip_settlements, trip_invitations, bookings, profiles, driver_profiles, journal_articles) + Supabase Realtime with non-recursive RLS.
* **States:** Every screen implements loading, empty, error, and success states with Zod server/client validation, integer paise, UTC stored / Asia/Kolkata displayed, and E.164 phones.
* **Sign-in point:** Browse/search free; sign-in required for Request transfer, Send package enquiry, Save plan, Create Trip Space, Join Trip Space, /account, /driver, and /admin.
* **Back behaviour:** URL-backed filters/tabs, preserved form drafts, single leave prompt (Keep / Discard), idempotency keys, and scroll-preserving overlays.
* **Next-step offer after booking:** Contextual next-step panel on /bookings/[id] and saved plans.

## 2.9 Places Module Spec (Slice C13 — feature/places-reviews)
* **Pages & Routes:**
  * Destination guide tabs: `/kerala/[slug]?tab=attractions|food|photos|videos|reviews`.
  * Place detail page: `/kerala/[destination]/[place]`.
  * Review & media upload forms: on `/kerala/[destination]/[place]`.
  * Admin places editor & moderation queue: in `apps/admin`.
* **Database Tables & View (`packages/db/supabase/migrations/...`):**
  * `places`: id, destination_id, place_type (attraction | food_spot), slug (unique), name, name_ml (nullable), area, description, description_ml (nullable), lat, lng, cuisine, signature_dishes, price_band (always labelled "Editor estimate"), opening_hours_verified, opening_hours_verified_at, editors_pick (boolean), source_note, status (draft | published | archived), timestamps & audit fields.
  * `place_media`: id, place_id, kind (photo | video), storage_path, caption, caption_ml (nullable), uploader_id, is_editorial (boolean), rights_confirmed (boolean, must be true), exif_stripped (boolean, default false; set to true only by the upload pipeline after stripping metadata; publishing is blocked while exif_stripped = false), duration_seconds, file_size_bytes, status (pending | published | rejected | taken_down), moderation fields.
  * `reviews`: id, place_id, user_id, booking_id (plain nullable uuid in C13; foreign key to bookings added in the C6 migration), rating (1–5), body, visited_on, verified_visit (boolean, default false; set only by a server function from bookings for completed bookings of user_id), status (pending | published | rejected, default 'pending'), unique (place_id, user_id).
  * `review_reports`: id, review_id, reporter_id, reason, details, status (open | resolved | dismissed), unique (review_id, reporter_id).
  * `place_ratings` view: exposes only published aggregates (place_id, published_review_count counting status = 'published' rows only, raw_avg_rating, bayesian_score) and never raw review or user rows.
* **Bayesian Ranking Rule (AGENTS.md §0c.4c):**
  * Formula: `score = (v/(v+m))*R + (m/(v+m))*C`
  * Where:
    * `v` = number of published reviews for the place
    * `R` = mean star rating of published reviews for that place
    * `C` = mean star rating across all published reviews in that place type (`food_spot` or `attraction`)
    * `m` = `BEST_MIN_REVIEWS` (from env, default 5)
  * A place with `v < m` is left out of the ranked list. If no published reviews exist for the place type, no ranked list is shown, and only "Editor's pick" items (`editors_pick = true`, clearly marked as editorial picks rather than ratings) appear.
* **States, Validation & RLS:**
  * **Four states:** Loading shimmer; empty ("No reviews yet" with zero stars when 0 published reviews; "Editor's pick" only when no ranked reviews exist); inline Zod/API errors; "Submitted for moderation" success state (status = 'pending').
  * **Validation:** Rating 1–5, review length 20–1500 chars, visited_on not in future, one review per user per place, rights_confirmed = true, media limits (jpg/png/webp ≤ 8 MB; mp4 ≤ 60 s and ≤ 50 MB).
  * **RLS & write guards:** Owners may update only body, rating, visited_on on their own reviews (and captions on their own media); user_id and booking_id cannot change after insert; owner edit resets status to 'pending' via trigger; status changes to published/rejected/taken_down happen only via an ops-role function, and media cannot publish while exif_stripped = false; verified_visit is set only by a server function from bookings. Tests must prove user A cannot read/edit user B's pending rows, and a user cannot publish their own review, set verified_visit, or alter user_id or booking_id.

## 3. Global App Shell, Navigation & Section Separation Rules

### 3.0 Slice Execution Order
The approved development and merge sequence for upcoming slices is:
1. **Docs PR** (`docs/c14-audit-specs`): Planning documents, regression checklist, and slice prompts.
2. **C15** (`feature/c15-auth-header`): Login that works (email and password with verification, forgot password), explicit `Home` link and header account menu.
3. **C14b** (`feature/c14b-navigation-structure`): Rest of navigation and section structure (mobile drawer, section surface alternation, above-the-fold value line, AI intent budget parsing). Starts after C15 is merged.
4. **C14e** (`feature/c14e-photo-intake`): Photo intake pipeline and verified editorial media.
5. **C14c** (`feature/c14c-result-shells`): Results shell (2-column flight results matching `04-flight-results-1.png`, sticky rails, transfer booking 3-step indicator matching `05-car-booking-payment-1.png`, live field-level phone validation).
6. **C14d** (`feature/c14d-recovery-polish`): Remaining polish (sub-page Home links where C15 and C14b did not cover them, friendly 404 recovery).
7. **C16** (`feature/c16-google-auth`): Google sign-in integration (following C14d).

### 3.1 Desktop & Mobile Header Specification (All Pages, Including Home)
- **Header Presence:** Every route—including `/` (Home)—MUST render a persistent top header bar (`h-16` desktop, `h-14` mobile) with the LetGetGo logo linking directly to `/`.
- **Desktop Sub-Page Header Links:** Keep `Post`, `Alert`, and `Trips` in the desktop sub-page header as shown in the lead's reference screens (`02-package-detail-1.png`, `03-train-results-1.png`, `04-flight-results-1.png`, `05-car-booking-payment-1.png`, `06-trip-with-ai-1.png`).
  - *QUESTION FOR LEAD:* The reference screens display `Post`, `Alert`, and `Trips` in the desktop sub-page header for all visitors. Should `Post` and `Alert` be shown as disabled / "Coming soon" for logged-out visitors, or hidden until signed in?
- **Mobile Navigation Drawer (`< 768px`):**
  - Home (`/`) and all sub-pages MUST display a visible hamburger toggle button (`aria-label="Open menu"`, minimum `44px × 44px` tap target) in the top header.
  - Opening the drawer lists these exact links in order:
    1. `Home` (`/`)
    2. `Flights` (`/flights`)
    3. `Stays` (`/stays`)
    4. `Transfers` (`/transfers`)
    5. `Packages` (`/packages`)
    6. `Destinations` (`/kerala`)
    7. `Plan a trip` (`/plan`)
    8. `Trips` (`/trip` or `/bookings`)
    9. `Login` (`/login`, or `My Profile` when signed in)
  - Every sub-page MUST also display an explicit `Home` link (in the header and breadcrumb trail) so a visitor can return to `/` in one tap.
- **Mobile Floating WhatsApp CTA (`Ask Local Desk`):**
  - Anchored at bottom-right above the mobile safe area (`bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] right-4 z-40`), NEVER at top-right where it covers the demo notice banner or header controls. *(Implemented and verified in C14a)*.
  - Checkout and booking pages (`isBookingPage`) MUST apply elevated clearance (`bottom-[calc(5.5rem+env(safe-area-inset-bottom,0px))]`) so the button never overlaps primary `Book` or `Pay` CTAs. *(Implemented and verified in C14a)*.

### 3.2 Home Section Separation & Horizontal Carousel Rule
- **Section Separation:** Adjacent home sections MUST alternate surface tokens (`bg-white` and `bg-ground`), separated by a `border-t border-line` divider and vertical spacing (`py-10` mobile, `py-14` desktop). White-on-white stacking with hairline-only separation is prohibited.
- **Card Carousels & Prev/Next Controls:**
  - Horizontal card rows on mobile MUST use a horizontal swipe track (`overflow-x-auto snap-x snap-mandatory`) rather than stacking cards vertically when prev/next arrows are shown. *(Implemented and verified in C14a)*.
  - Previous (`<`) and Next (`>`) arrow buttons MUST programmatically scroll the track by one card width (`scrollBy({ left: ±cardWidth, behavior: 'smooth' })`) and hide or disable cleanly when total items $\le 4$ or at track boundaries. *(Implemented and verified in C14a)*.
- **Card Overflow & Truncation Guard:**
  - Card titles wrap up to 2 lines (`line-clamp-2 min-h-[2.5rem]`) without cutting mid-word; price and `Book` / `View` CTAs sit in a dedicated bottom row (`flex justify-between items-center gap-2`) with `min-w-0` container guards so text and buttons never clip. *(Implemented and verified in C14a)*.

### 3.3 Result Pages App Shell Rule (`/flights`, `/stays`, `/transfers`)
- **/flights Desktop Layout Rule:**
  - `/flights` stays two columns (sticky left filter rail and scrolling right results column) matching the lead's reference screen `04-flight-results-1.png`. It does NOT have a third summary rail.
  - *QUESTION FOR LEAD:* The lead's screen `04-flight-results-1.png` shows a 2-column layout for flight results. For `/stays` and `/transfers`, should they follow the 2-column layout matching `04-flight-results-1.png` or a 3-column layout with a right-hand sticky trip summary rail?
- **URL-Preserved Back Behaviour:**
  - Selected home category chip (`?loc=...`), active filters, and list scroll state MUST be synced in URL query parameters (`replaceState` on chip click per C14a) so pressing browser `Back` restores the exact chip selection and scroll position. *(Implemented and verified in C14a)*.

### 3.4 Four Mandatory States & Inline Form Error Placement
- **Four States on Every Screen:**
  1. **Loading:** Structural skeleton placeholders matching final card/form dimensions (zero layout shift).
  2. **Empty:** Clear plain-word explanation + single recovery CTA (e.g., `"Reset filters"` or `"Back to Kerala destinations"`). Never render a blank void. *(Empty package chip fallback implemented in C14a)*.
  3. **Error:** Non-destructive error banner or inline message with a `"Try again"` action and a direct `Home` link.
  4. **Success:** Explicit confirmation banner/screen with next-step navigation (`View Booking`, `Back to Home`).
- **Inline Field-Level Validation (Forms):**
  - All form inputs (including phone/WhatsApp fields on `/transfers/book`, `/stays/[hotel]/book`, and `/flights/[offer]/book`) MUST validate on `onBlur` and `onChange` (after first touch) as well as `onSubmit`.
  - Numeric phone/WhatsApp inputs MUST reject or flag non-digit characters immediately and render the validation error message directly beneath the offending input (`aria-describedby`), NEVER solely next to the `Pay` button at the bottom of the page.

---

## 4. Page-Specific Updates

### 4.1 Home (`/`) — Reference: `docs/reference/lead-screens/01-home-1.png`, `01-home-2.png`, `01-home-3.png`
- **Above-the-Fold Value Proposition:** Render a clear 1-line subtitle directly under the hero heading explaining what LetGetGo is for (exact copy pending Lead approval, marked `TODO(content)`).
- **Shortcut Chips & "View More":** Every shortcut button and `"View more"` link MUST route to a populated route (`/kerala`, `/plan`, `/flights`, `/stays`, `/transfers`, `/packages`) with active filter params—never a near-empty stub page. *(Implemented and verified in C14a)*.
- **"Popular in Kerala" Dropdown Card:** Labelled `"Popular in Kerala"` (zero geolocation code), matching search input width (`max-w-lg mx-auto`), rendering thumbnail placeholders and `"Sample"` / `"Editor estimate"` from-prices only when present in DB. *(Implemented and verified in C14a)*.
- **AI Search Bar:** Query intent parser must extract destination, duration, and INR budget (e.g., `"trip to munnar under 15000"`) and pre-fill `/plan?destination=munnar&budget=15000` even when running in fallback mode without the external Python AI service.

### 4.2 Flight Results (`/flights`) — Reference: `docs/reference/lead-screens/04-flight-results-1.png`
- **Compact Search Header:** Replace the oversized gradient hero on `/flights` with a compact white search row (`bg-white border border-line`) containing origin, destination, date, travellers, and a round primary go button matching `04-flight-results-1.png`.
- **App Shell:** Enforce 2-column desktop layout matching `04-flight-results-1.png` (sticky left filter rail and scrolling right results column).

### 4.3 Stay Results & Detail (`/stays`, `/stays/[hotel]`)
- **Image Placeholders:** Never print raw `alt` strings as visible text when an image URL is missing or fails `onError`. Render `LabelledPlaceholder` (`TODO(content): Kerala photography` + `Sample` badge). *(Implemented and verified in C14a)*.
- **App Shell:** Sticky left filter rail, scrolling center results. *(Layout: see QUESTION FOR LEAD under Section 3.3)*.

### 4.4 Transfer Booking (`/transfers/book`) — Reference: `docs/reference/lead-screens/05-car-booking-payment-1.png`
- **Step Indicator:** Display a visible 3-step progress bar at the top of the flow: `1. Select Vehicle` $\rightarrow$ `2. Passenger & Pickup Details` $\rightarrow$ `3. Confirm & Pay`.
- **WhatsApp / Phone Validation:** Restrict/validate E.164 or 10-digit Indian mobile input live on blur/change with an inline error directly beneath the WhatsApp input field.

### 4.5 AI Itinerary Planner (`/plan`) — Reference: `docs/reference/lead-screens/06-trip-with-ai-1.png`
- **Chip Contrast & Active State:** All selectable chips (including default-selected `Travel Pace: Balanced` and `Interests: Backwaters`, `Hills & Tea`) MUST use readable design tokens across all states: unselected (`bg-white text-ink border border-line hover:border-navy`) and selected (`bg-navy text-white border border-navy` or `bg-red text-white border border-red`). *(Implemented and verified in C14a)*.

### 4.6 Login (`/login`), Sign Up (`/signup`), Footer Links & 404 Recovery
- **Auth Header & Copy:** Keep `Post`, `Alert`, and `Trips` in the desktop sub-page header per lead reference screens. *(See QUESTION FOR LEAD under Section 3.1)*. Align OTP/Magic Link wording with the actual Supabase auth flow (`"Send sign-in link"` if sending an email link, or `"Send 6-digit code"` if sending OTP).
- **Unconfirmed Email Recovery:** When Supabase returns `"Email not confirmed"`, display an inline `"Resend confirmation email"` button right below the error message with cooldown feedback.
- **Footer & Dead-End Routes:**
  - Keep `/journal`, `/privacy`, `/terms`, and `/cancellation` hidden from the footer until the Lead supplies approved text; never leave dead `href="#"` social links. *(Verified in C14a)*.
  - Do not plan public legal pages (`/privacy`, `/terms`, `/cancellation`). They wait until the lead supplies text (AGENTS.md §0b.5).
  - Replace `"Destination Not Found"` dead ends and dead `"Coming soon"` pills with a friendly recovery screen featuring a `Home` button and links to active Kerala destinations (`/kerala`).

---

## 5. Motion
Motion rules live in AGENTS.md section 4; each public marketing page gets one signature interaction, to be chosen per page in slice C11 (TODO).
