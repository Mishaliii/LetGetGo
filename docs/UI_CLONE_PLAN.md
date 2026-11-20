# LetGetGo: UI clone plan (lead decision of 20 Nov 2026)

## 1. The decision

The lead wants the complete UI and UX of the old site rebuilt in the new project. Code and stack may change. The look and flow must match. Flights and hotel booking are in scope. The landing page search becomes an AI search that sends the visitor to the right page. We add lively motion on top.

This is a valid product decision and the plan below follows it. The new project, database, login, admin and payments work stays. What changes is the front end design and the scope.

## 2. Things to tell the lead plainly (not objections, facts that affect the plan)

1. **Flights and hotels need a data source.** The old pages show fixed sample fares. A real flight page needs a licensed provider (an API) or affiliate links. A real hotel page needs our own catalogue or a partner feed. The UI can be built now. Real results cannot appear until a source is chosen. Until then the pages show a clear "through our partner" state, never invented prices.
2. **The old UI contains other companies' assets.** Airline logos (Vistara, flydubai), Tripadvisor and Goibibo images, a Ritz-Carlton hotel photo, and an "eDreams" panel. The clone replaces them with owned or licensed material or labelled placeholders. The layout stays the same.
3. **Size of the work.** The old customer site has 8 real pages. Admin has 31 and supplier 11. The clone of the 8 customer pages is manageable. Whether admin and supplier must also look identical is a question for the lead (section 7).
4. **Time.** Flights and hotels add two full booking journeys on top of transfers, planner and Trip Space. Plan on a longer schedule and ask Antigravity for an estimate for each slice before agreeing dates.
5. **Booking mechanics differ.** Transfers go through request, ops confirmation, payment, driver assignment. Flights and hotels need a partner flow or the same ops flow. The lead should say which.

## 3. Legacy pages to clone (customer side)

| Legacy file | New route | Notes |
|---|---|---|
| `index.html` (home) | `/` | Logo, big AI search "Where to?", Nearby and Recently viewed dropdown, top bar with currency, language and My Profile |
| `flight-index.html` | `/flights` and `/explore/[place]` | Category pills (Flights, Vacation Rentals, Restaurants, Book Bus, Write Review), gradient search band, destination guide sections (Explore, Travel Advice, Essential, Great For, map) |
| `flights.html` | `/flights/results` | Filter sidebar (departure, stops, price, airlines, airports), sort bar, fare calendar, result cards with Flight Details tabs |
| `flight-details.html` | `/flights/[offer]` | Ticket details, fare summary with wallet and EMI line, share panel, trust panel |
| `booking.html` | `/flights/[offer]/book` | Traveller details, baggage, contact details, add another adult, payment |
| `accomodation.html` | `/stays` | Hotel list with filters and badges |
| `gallery1.html` | `/stays/[hotel]/photos` | Photo gallery |
| `book-accomodation.html` | `/stays/[hotel]/book` | Dates, guests, price summary |

New pages in the same style: `/transfers`, `/plan`, `/trip/...`, `/packages`, `/groups`, `/account`, `/driver`.

Admin (31 pages) and supplier (11 pages): see question 3 in section 7.

## 4. The AI search on the landing page

- The visitor types anything: "flight to Dubai next Friday", "family package Munnar 3 days under 20k", "10 friends Alleppey houseboat", "hotel in Kochi near airport", "airport to Munnar transfer".
- The AI service returns JSON: intent (flight, hotel, transfer, group_trip, itinerary, package, destination, unknown), places, dates, people, budget, confidence.
- The site redirects to the matching page with fields prefilled: flight search, hotel list, transfer route, Trip Space creation, planner, package list, or destination page.
- Low confidence shows two or three page suggestions instead of guessing.
- It never books or prices. If the model is slow, a keyword fallback routes the visitor.
- Needs 20 or more evaluation prompts before launch.

## 5. Revised slice plan

Slices 1 to 4 stay as built. Slice 5 (home and destinations) is redone in the old look.

| Slice | Branch | What |
|---|---|---|
| C1 | `feature/ui-foundation` | Tokens from legacy CSS (colours, Poppins and Quicksand), logo, header, footer, pills, buttons, inputs, cards, filter sidebar, tabs, gradient band. A `/design` page showing them. Header and footer replace the current ones |
| C2 | `feature/ui-landing` | Landing page clone: logo, AI search box with dropdown (Nearby, recently viewed), top bar. Search works with a keyword router first |
| C3 | `feature/ui-explore` | Category pills and the destination guide page (Kerala content from the database) |
| C4 | `feature/ui-flights` | Flight search, results with filters, details, booking checkout. Partner interface and a clear no-provider state. Playwright tests |
| C5 | `feature/ui-stays` | Hotel list, gallery, booking page, from our own catalogue |
| C6 | `feature/transfers` | Transfer finder, route, booking, ops confirmation, Razorpay (unchanged from the old plan, in the new look) |
| C7 | `feature/driver-portal` | Unchanged |
| C8 | `feature/ai-search-planner` | The AI intent router, then the planner |
| C9 | `feature/trip-space` | Unchanged, in the new look. Also group booking entry |
| C10 | `feature/packages-journal-legal` | Packages, journal, legal pages |
| C11 | `feature/motion-layer` | Lively motion across pages |
| C12 | `feature/admin-ui` | Admin and supplier in the old style, if the lead requires it |

Do C1 first. Everything after it reuses it.

## 6. Prompts

### 6.1 Gemini: sync message (attach the new `AGENTS.md` and this file)

```
Project update. Slices 1 to 5 are merged in the new Next.js and Supabase project. The lead has now decided that the complete UI and UX of the old site must be rebuilt in the new project: landing page, flight search and results, flight details, flight booking, hotel list, gallery, hotel booking, destination guide. The look and flow must match the old pages closely. Code and stack may change. Flights and hotel booking are in scope, and the landing search becomes an AI intent router. Lively motion is added on top.

Read the attached AGENTS.md fully; section 0 and 3b are new. Read UI_CLONE_PLAN.md.

Do these, without writing application code:
1. Update docs/page-specs.md and docs/legacy-migration.md for the 8 legacy customer pages using the route map in section 3 of UI_CLONE_PLAN.md. For each page list the components it needs, the data it reads, the states (loading, empty, error, success), and what is replaced because it came from another company.
2. Update the slice table with slices C1 to C12.
3. Write the Antigravity prompt for slice C1 only, under 70 lines, with the completion report format from the playbook.
4. List the questions the lead must answer before C4 and C5 (flight data provider, hotel source, booking flow, admin clone).
Mark every guess as ASSUMPTION. Do not invent prices, fares, hotel names or legal text.
```

### 6.2 Antigravity: before slice C1 (do this first)

```
Create branch feature/agents-update from develop. Replace AGENTS.md in the repo root with the attached file and copy it to docs/AGENTS.md. Add UI_CLONE_PLAN.md to docs/. Add this line to docs/slice-log.md: "2026-11-20: Lead decision: clone legacy UI and UX into the new build; flights and hotels in scope; slices C1 to C12". Change no other file. Commit and open a pull request into develop. Report the diff summary.
```

### 6.3 Antigravity: slice C1 (use Gemini's final wording, or this)

```
Create branch feature/ui-foundation from develop. Plan first and wait for my approval.

Goal: rebuild the legacy site's visual language in the new project. Attached: screenshots of the legacy pages (home, flight search, results, flight details, booking, admin) and the company logo file. Open the legacy pages in the browser from the legacy folder as a visual reference. Do not edit legacy. Do not copy its code or CSS.

Build in packages/ui and apps/web: 
- tokens.css with the legacy colours, radii and spacing read from the legacy CSS and screenshots, Poppins and Quicksand self-hosted;
- header (logo, search pill, Post, Alert, Trips, Login pill), category pills row, footer;
- components: pill button, outlined pill, gradient band, search field row, filter sidebar group, result card, tab row, fare summary panel, form input with label and error, badge, breadcrumb;
- a /design page showing each component.
Replace the current header and footer in apps/web and apps/admin only where they conflict; keep all existing routes working.

Rules: AGENTS.md sections 0, 3 and 5. No third-party names or logos. Match the screenshots at 1440 and 390 px. Add loading, empty and error states to every component that needs them. No motion except hover and focus.

Report: files changed, commands run with output (typecheck, lint, test, build), screenshots at 360, 390, 768 and 1440 px next to the legacy references, and what does not match yet.
```

### 6.4 Antigravity: demo data addendum (add to slices C4 and C5)

```
Flights and hotels run in demo mode for now, as AGENTS.md section 3b says. Build FlightProvider and HotelProvider interfaces in packages/db, a demo adapter that reads sample files from packages/db/seed/demo/, and a stub partner adapter that throws "not configured". Select by FLIGHT_PROVIDER and HOTEL_PROVIDER. Show the "Demo data" banner and "Sample" price labels. Use only invented airline and hotel names. Hotels go in the catalogue tables with is_demo = true. Demo booking takes no payment and ends on a demo confirmation page. Make the production build fail if demo is selected without ALLOW_DEMO_IN_PRODUCTION=true. Add a Playwright test for the demo journey and a unit test that proves swapping the provider needs no UI change. In the report, list every screen showing demo data and the adapter that will replace it.
```

## 7. Questions for the lead (short)

1. Flights: demo data now is agreed. Which provider or affiliate programme will replace it, and roughly when?
2. Hotels: demo data now is agreed. Will the real source be our own catalogue of homestays and partner hotels, or a hotel partner feed?
3. Admin and supplier: must the 31 admin pages and 11 supplier pages look identical to the old ones, or only the customer pages?
4. Booking flow: should flights and hotels use ops confirmation like transfers, or partner checkout?
5. Logo: please send the logo file and say whether the "ANYWHERE" tagline stays, given the Kerala-first start.
6. Currency and language: INR only at first, with the USD and EN switcher shown but inactive? Or fully working?
7. Third-party images: please confirm that Tripadvisor, Goibibo and airline images are replaced with owned or licensed material.

## 8. Order of work this week

1. Run 6.2 in Antigravity and merge.
2. Send Gemini the message in 6.1 with the two files.
3. Run slice C1 once Gemini returns the final prompt.
4. Send the lead the seven questions.
