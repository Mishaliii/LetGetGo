# LetGetGo: user flows, forward and backward navigation, and engagement ideas

Date: 20 Nov 2026. Companion to UI_CLONE_PLAN.md. Pictures: FLOW_map.png (all journeys) and FLOW_transfer_booking.png (who does what in a transfer booking).

## 1. How a visitor enters

- The landing page AI search or the tabs under the logo.
- A destination page found through search engines or shared links.
- A WhatsApp button with page context filled in.
- A Trip Space invite link (`/trip/join/[token]`).
- Drivers and ops sign in at their own addresses (`/driver`, `/admin`).

The AI search returns an intent and the site opens the matching page with fields filled in:

| Intent | Opens |
|---|---|
| flight | `/flights` with from, to, date, passengers |
| stay | `/stays` with place, dates, guests |
| transfer | `/transfers/[route]` with route, date, people |
| itinerary | `/plan` with the typed request |
| package | `/packages` filtered by place, days, budget |
| group trip | `/trip/new` with place, people |
| place | `/kerala/[slug]` |
| unsure | a box with two or three page suggestions |

Route naming check: the C2 build created `/hotels` but the tab says Stays. Pick one. Recommendation: use `/stays` everywhere and redirect `/hotels` to it.

## 2. Rule for every journey: browse free, sign in only when it matters

Guests can search, read results and see prices. Sign-in is asked only at these points: Request transfer, Book flight, Book stay, Send package enquiry, Save plan, Create Trip Space, Join Trip Space. After sign-in the visitor returns to exactly that screen with everything filled in. Sign-in uses email or phone code through Supabase. The form asks for the minimum.

## 3. The journeys, step by step

### 3.1 Transfer (real from day one)
1. `/transfers` list or landing search.
2. `/transfers/[route]`: date, time, passengers, vehicle. The fixed total and cancellation and refund terms are visible. One red button: Request this transfer.
3. Sign in if needed, then return here.
4. `/bookings/[id]` shows the timeline: Requested, Confirmed by ops, Paid, Driver assigned, Completed.
5. Ops confirms in the admin. The traveller gets WhatsApp and email. The page shows Pay.
6. Razorpay opens as an overlay on the same page. A signature check and duplicate-event protection protect the payment.
7. Driver name, years driving, vehicle and number appear. The driver marks Start and Completed.
8. Completed page offers the next step (section 5).

### 3.2 Flight (demo now, partner later)
1. `/flights`: the gradient search band (one way or return, from, to, dates, travellers).
2. `/flights/results?from=&to=&date=&pax=`: filter sidebar, sort bar, fare calendar, result cards. Filters live in the URL.
3. `/flights/[offer]`: details with tabs (flight information, fare details, baggage, cancellation) and the fare summary.
4. `/flights/[offer]/book`: traveller details, contact, baggage, fare summary.
5. Demo mode: a demo confirmation page that says it is a demo and takes no payment. Real mode: partner checkout, or the same ops flow as transfers.
6. `/bookings/[id]` holds the record.

### 3.3 Stay (our own catalogue first)
1. `/stays`: list with filters (price, rating, amenities, area).
2. `/stays/[hotel]`: details and photo gallery (`/stays/[hotel]/photos`).
3. `/stays/[hotel]/book`: dates, guests, price summary and terms.
4. Request, then `/bookings/[id]` with the same timeline idea (Requested, Confirmed, Paid, Completed).

### 3.4 AI itinerary
1. `/plan`: the typed request streams in as a day-by-day plan with a map. Every place comes from our database. Prices are labelled and come from the database.
2. The traveller edits days, then Saves (sign-in).
3. Saved trip offers: Request transfers for this plan (routes pre-filled), See stays, Create Trip Space.
4. The AI never books or pays. It prepares actions and the traveller confirms.

### 3.5 Package
1. `/packages` list, `/packages/[slug]` itinerary, inclusions and price.
2. Enquiry form (name, phone, dates, people) with a WhatsApp option.
3. `/bookings/[id]`: Enquiry received, Quote sent, Confirmed, Paid.

### 3.6 Group trip
1. `/trip/new` or from a saved plan. Creator names the trip.
2. Invite link (hashed, expiring). Members open `/trip/join/[token]` and sign in.
3. `/trip/[id]`: shared itinerary, polls, expenses with exact splits, settle-up records (no money moves), checklist, attached bookings.
4. Realtime updates. Removing a member stops access at once.

### 3.7 Account, driver and ops
- `/account`: My bookings (all types in one list), saved plans, trips, profile. Every booking opens `/bookings/[id]`.
- `/driver`: assigned trips, availability, documents. Status updates feed the traveller's timeline.
- `/admin`: ops confirm requests, assign drivers, manage the catalogue and fares.

## 4. Forward and backward rules (so nobody loses work)

1. **State lives in the URL.** Search words, filters, sort order, dates and passengers sit in the address, so Back, Forward, refresh and shared links all restore the same view.
2. **Forms keep a draft.** Traveller and guest details are saved as a draft while typing (in the browser, and in the account once signed in). Back never empties a form.
3. **Back never creates a second booking.** A request is made once per attempt with an idempotency key. Pressing Back, refresh or double tap returns the same booking.
4. **Sign-in returns to the same step.** A return address is stored; after sign-in the page loads with the draft in place.
5. **Prices are checked again on return.** If a fare changed or expired (flight offers expire after about 15 minutes), a clear notice shows the new total with a Continue button. Prices never change silently.
6. **Each page has a visible way back.** Breadcrumb on desktop, back arrow on mobile (`Home > Transfers > Cochin Airport to Munnar`). The browser Back button always agrees with it.
7. **Leaving a half-done booking asks once.** "Keep your details for later?" with Keep or Discard. It never blocks.
8. **Cancel is one click on `/bookings/[id]`.** The refund terms appear in plain words before the traveller confirms. The status timeline records the cancellation.
9. **Overlays stay overlays.** Payment, sign-in and the suggestion box open on the same page. Closing them returns to the exact scroll position.
10. **Dead ends are filled.** Empty results offer the nearest dates, a nearby place, or a WhatsApp question. Errors say what happened and what to do next.

## 5. After a booking: connect the features

Each completed booking offers one natural next step, which links the products together:

| After this | Offer |
|---|---|
| Flight booked | Transfer from the arrival airport at the flight's arrival time (route and time pre-filled) |
| Stay booked | Transfer to the stay, then Add to Trip Space |
| Transfer completed | Stay near the destination, or Plan the next day |
| Plan saved | Request transfers, See stays, Create Trip Space |
| Any booking | Add to Trip Space, and Share with the group |

## 6. One booking record

Transfers, flights, stays and packages share one `/bookings/[id]` page and one table. The type decides the timeline labels and the fields. This keeps My bookings simple and lets ops use one queue. Demo bookings carry a visible Demo label and a flag, and never take payment.

## 7. Making it more engaging (inside the old UI)

The lead's layout stays. These ideas add life on top of it. All need a calm version for reduced motion, and all must keep mobile Lighthouse performance at 85 or more.

**Search, the heart of the page**
- The placeholder types itself through real examples, one every few seconds.
- As the visitor types, small chips appear under the box showing what the AI understood (From: Cochin Airport, To: Munnar, People: 4). They can be tapped to correct.
- Tabs have a sliding indicator, and the example chips under the search change with the tab.
- Pressing Search shrinks the box to a loading line and wipes to the next page.

**Hero**
- Wave layers drift slowly. Headline lines rise in.
- A light pointer shift on the gradient (desktop, small).
- Later, real Kerala photos crossfade behind the gradient as the active tab changes.

**Scroll**
- Route rows slide in. On hover, a tiny route line draws and a photo follows the cursor.
- Place tiles in a drag-scroll rail with momentum, slow zoom on hover, and a progress bar.
- Pinned scene "A road trip in three scrolls": a line draws Kochi, Munnar, Alleppey on a map while stop notes fade in.
- Section backgrounds fade from white to grey-blue and back.

**Details people notice**
- Buttons lift and have a subtle magnetic pull (desktop).
- Booking confirmed: a check mark draws itself. The status timeline fills step by step.
- Skeleton shimmer while results load, never a blank page.
- Trip Space preview: poll bars fill and an expense split balances, using real components, not made-up numbers.
- A Malayalam and English greeting switch tied to the language selector, and a thin Kerala-style border line as a divider.

**Not recommended**
- Heavy 3D or video backgrounds (slow on 4G).
- Fake counters or reviews. Only real numbers, such as the number of published routes.
- Anything that moves in forms or checkout screens. Keep those calm.

## 8. Build order for these flows

C2b landing layout, then C3 destination guide, C4 flights (demo), C5 stays, C6 transfers with the booking record, C7 driver, C8 AI planner, C9 Trip Space, C10 packages and journal, C11 motion layer. The shared `/bookings/[id]` page and the "Next step" panel are built in C6 and reused by C4, C5 and C10.

---

## 9. LetGetGo Core User Journeys — Entry, Orientation, Back & Home Navigation

### Journey 1: Plan a Trip (`/plan`)
- **Entry Points:**
  1. Home (`/`) AI search bar (e.g., `"trip to munnar under 15000"`) $\rightarrow$ redirects to `/plan?destination=munnar&budget=15000`.
  2. Header or mobile hamburger menu $\rightarrow$ `Plan a trip` (`/plan`).
- **Step-by-Step Flow:**
  1. **Configure Preferences:** Visitor selects gateway (`COK`, `TRV`, `CCJ`, `CNN`), days (`1–14`), group type, pace (`Relaxed`, `Balanced`, `Active`), and interests (`Backwaters`, `Hills & Tea`, etc.). All chips display legible token contrast at rest, hover, focus, and selected.
  2. **Generate / Stream Itinerary:** Visitor submits form; skeleton days stream in with AI disclosure banner (`"AI-generated itinerary draft — verify opening hours and live availability before booking"`).
  3. **Inspect Day Stops & Book Legs:** Visitor clicks a place card (`/kerala/[slug]/places/[place]`), `"View Stays"` (`/stays`), or `"Book Transfer"` (`/transfers/book`).
  4. **Save or Share:** Visitor clicks `"Save to Trip Space"` (`/trip/new?...`) or `"Share Plan"`.
- **Where the User Sees "Where Am I":** Persistent top header with `Plan a trip` active state + breadcrumb `Home > Plan a Trip`.
- **How They Go Back:** Browser `Back` returns to `/` with prior chip selection (`loc=...`) and scroll position intact (or returns from `/kerala/[slug]/places/[place]` back to `/plan` via URL params).
- **How They Reach Home:** Clicking the LetGetGo logo in the header, `Home` in the breadcrumb trail, or `Home` in the mobile hamburger menu.

### Journey 2: Book a Transfer (`/transfers` $\rightarrow$ `/transfers/book` $\rightarrow$ `/bookings/[id]`)
- **Entry Points:** Header/mobile menu `Transfers` (`/transfers`), Home transfer shortcut, or `"Book Transfer"` from `/plan`.
- **Step-by-Step Flow:**
  1. **Step 1 — Select Route & Vehicle (`/transfers`):** Visitor picks origin (e.g., `COK`), destination (e.g., `Munnar`), date/time, passengers, and selects a vehicle card (`Sedan`, `Innova`, `Tempo Traveller`).
  2. **Step 2 — Passenger & Pickup Details (`/transfers/book`):** Visitor enters lead passenger name, email, WhatsApp/phone number (validated inline on blur/change with field-level error message directly under the input), pickup address, and checks mandatory cancellation terms.
  3. **Step 3 — Confirm & Pay (`/transfers/book` $\rightarrow$ `/bookings/[id]`):** Visitor triggers Razorpay Checkout (or demo confirmation in demo mode; zero card/CVV inputs on LetGetGo).
  4. **Track Booking (`/bookings/[id]`):** Visitor views booking status (`requested` $\rightarrow$ `confirmed` $\rightarrow$ `completed`) and `"Write a verified review"` CTA once completed.
- **Where the User Sees "Where Am I":** Header + breadcrumb (`Home > Transfers > Book Transfer`) + 3-step progress bar (`1. Select Vehicle` $\rightarrow$ `2. Passenger & Pickup Details` $\rightarrow$ `3. Confirm & Pay`).
- **How They Go Back:** Step 1 back link (`"Change vehicle or route"`) or browser `Back` to `/transfers` preserving selected route/date query params.
- **How They Reach Home:** Header logo, breadcrumb `Home` link, mobile menu `Home`, or `"Back to Home"` CTA on `/bookings/[id]`.

### Journey 3: Book a Stay (`/stays` $\rightarrow$ `/stays/[hotel]` $\rightarrow$ `/bookings/[id]`)
- **Entry Points:** Header/mobile menu `Stays` (`/stays`), `/hotels` (permanent redirect to `/stays`), Home stay card, or `/plan` stay link.
- **Step-by-Step Flow:**
  1. **Search & Filter (`/stays`):** Visitor enters destination, dates, and guests; filters stay sticky on the left while center stay cards scroll. *(Layout note: see QUESTION FOR LEAD in docs/page-specs.md on 2-column vs 3-column)*. Missing photos render `LabelledPlaceholder` (never raw alt text).
  2. **Inspect Stay (`/stays/[hotel]`):** Visitor reviews room options, `"Sample"` / `"Demo data"` notices, and amenities.
  3. **Guest Details & Checkout (`/stays/[hotel]/book`):** Visitor fills guest contact info (with inline field validation) and confirms reservation.
  4. **Confirmation (`/bookings/[id]`):** Visitor views booking reference and status.
- **Where the User Sees "Where Am I":** Header + breadcrumb (`Home > Stays > [Property Name] > Checkout`) + 3-step booking indicator.
- **How They Go Back:** `"Back to search results"` / browser `Back` restores `/stays` with filter query params and scroll position preserved.
- **How They Reach Home:** Header logo, breadcrumb `Home`, or mobile drawer `Home`.

### Journey 4: Search a Flight (`/flights`)
- **Entry Points:** Header/mobile menu `Flights` (`/flights`) or Home `"Explore Our Flight Trips"` card.
- **Step-by-Step Flow:**
  1. **Compact Search Row (`/flights`):** Visitor enters origin, destination, departure date, and passengers in the compact white top search bar (`bg-white border-line`) matching `docs/reference/lead-screens/04-flight-results-1.png` and clicks the round go button.
  2. **Filter & Compare Results (`/flights`):** Left filter panel remains sticky (`stops`, `airlines`, `price`, `time`); right flight cards scroll independently in a 2-column layout matching `docs/reference/lead-screens/04-flight-results-1.png`.
  3. **Select & Proceed (`/flights/[offer]/book` or demo flow):** Visitor selects fare option and reviews passenger details with inline validation.
- **Where the User Sees "Where Am I":** Header (`Flights` active) + compact search summary bar + breadcrumb (`Home > Flights`).
- **How They Go Back:** Browser `Back` returns to `/` with selected home chip and scroll position restored.
- **How They Reach Home:** Header logo, breadcrumb `Home`, or mobile drawer `Home`.

