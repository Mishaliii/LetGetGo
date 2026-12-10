# AGENTS.md — LetGetGo build rules

## 0. Lead decision of 20 Nov 2026 (overrides anything below that conflicts)
The lead requires the complete UI and UX of the old site (`legacy/`) to be rebuilt in the new project: landing page,
flight search and results, flight details, flight booking, hotel list, hotel gallery, hotel booking, and the other
pages it contains. The look, layout, spacing, components and user flow match the old pages closely. Code, stack and
text may change; the UI and UX may not drift. Flights and hotel booking are in scope. The landing search is an
AI search that routes the visitor to the right page (flight, hotel, transfer, group trip, itinerary, package).
On top of the old UX we add lively motion (section 4). Where this block conflicts with sections 1 to 3, this block wins.
Nothing else changes: no third-party brand assets, no invented availability outside labelled demo mode (section 3b), real data everywhere else.

## 0b. Lead reference screens (21 Nov 2026, folder `docs/reference/lead-screens/`)
The lead supplied six screenshots of the target site: home, package detail, train results, flight results, car booking with payment, Trip with AI. They are the layout reference, together with `legacy/`. Rules that come with them:
1. Match their layout, spacing, components and flow. Where a screenshot and a mock by Claude or Gemini differ, the screenshot wins. Every slice report shows a side-by-side of the page and its reference screenshot.
2. The home page hero is white: top corner bar (a "Create Trip with AI" gradient pill on the left; EN, currency and My Profile on the right), the logo beside one search field with the round "go" button, and a "Near By" dropdown under it. There is no gradient hero on home. Sub-pages use the header with logo, small search pill, Post, Alert, Trips and the Login pill, then the category pill row (Flights, Trains, Hotels, Cars, Flight + Hotel, Cruise, Destinations).
3. Scope of the pills. Flights, Hotels, Cars (built as fixed-price Transfers), Packages and Destinations are in scope. Trains, Cruise and Bus appear in the screenshots but are not in scope until the lead decides: hide them, or show them as "Coming soon". Do not build their data.
4. Everything in the screenshots that belongs to another company is replaced: airline names (IndiGo, Air India, SpiceJet, Vistara, Go First), hotel names (Le Meurice, Lutetia, Ritz, Plaza Athenee), train and cruise operators, car models used as brand claims, and all stock photos. Use invented names under section 3b and labelled placeholders. Paris, New York, Tokyo and Dubai sample places become Kerala places from the database. Prices are INR, never USD.
5. Remove claims we cannot back: "We Price Match", "Holiday Deal Discount", "unbeatable deals", "24/7 customer support", "hundreds of airlines", fake fare calendars. Show a fare per date only if the provider returns it (demo mode: labelled Sample). Rewrite the footer SEO texts with true statements only. Fix footer errors from the screenshots (repeated Privacy Policy under Product Offering, the "Tranks" typo) and list only pages that exist.
6. Payment screen: never build card, CVV or bank fields. Payment methods are shown by Razorpay Checkout as an overlay (real transfers) or as a disabled sample in demo mode. Our page collects no card data.
7. The rocket emoji on the Trip with AI page is replaced by a line icon. The "Notify me" email form needs a consent checkbox. When the real planner ships, the page becomes the planner.
8. The Google Maps embed is replaced by MapLibre. Lorem ipsum and "LetGetGo....?" placeholder text are replaced by real copy marked TODO(content).

## 0c. Lead master plan and the places module (22 Nov 2026, file `docs/reference/master-plan.pdf`)
1. The master plan is the lead's product plan: stages 0 to 11, three brands, agency SaaS, creator marketplace, Thrillworth, LetGetCare and a Flutter app. This repository builds LetGetGo web first. Everything else in it is a later stage. Do not build it without a written task that names the stage.
2. The master plan names NestJS, MongoDB and Flutter. Section 2 of this file stays in force until the lead answers in writing (see `docs/open-questions.md`). Do not introduce NestJS, MongoDB or Flutter code.
3. Master plan rules that apply now: a successful payment is never a booking confirmation (confirmation comes from ops or the supplier); AI never confirms, charges, refunds or cancels; indicative prices are labelled and never shown as confirmed; no static mock data in production workflows outside labelled demo mode; platform verification is never called government certification; patient data (LetGetCare, later) is kept isolated from travel data.
4. Places module (destination guide, attractions, food spots, ratings, reviews, photos, videos):
   a. Data: places of type attraction or food spot belong to a destination. Fields: name, Malayalam name, area, short description in English and Malayalam, map point, photos, videos, source note. Food spots add cuisine, signature dishes and an editor price band labelled "Editor estimate". Opening hours appear only when verified and dated.
   b. Ratings and reviews are real rows only. A rating, count or "best" label is never typed in by hand or invented. With no reviews the page says "No reviews yet" and shows no stars. One review per signed-in user per place, with a visit date, 1 to 5 stars and text. Reviews are moderated (pending, published, rejected), can be reported, and the author can edit or delete their own. A "Visited through LetGetGo" badge appears only if a booking row proves it.
   c. "Best" lists rank by a Bayesian average and show only places with at least 5 published reviews (value in env). Until then a list shows "Editor's pick" labels set by staff in the admin, clearly not ratings.
   d. Media: our own editorial photos and videos first. Traveller photos next, traveller videos after moderation tools exist. Uploads go to Supabase Storage with type and size limits (images jpg, png, webp up to 8 MB; video mp4 up to 60 s and 50 MB), the uploader confirms they own the rights, location metadata is stripped, nothing publishes before moderation, and there is a takedown route. Photos and videos are served through `next/image` and a lazy video player with captions field.
   e. Never copy or scrape ratings, reviews, photos or text from Tripadvisor, Google, Booking or any other site. Third-party rating feeds only under a recorded licence in `docs/legacy-audit.md`.
   f. Seed content is entered by our team through the admin with a source note, and listed as `TODO(content)`. Starting destinations from the master plan: Kochi and Fort Kochi, Munnar, Alappuzha, Wayanad, Varkala, Kumarakom, Kovalam.
   g. Every table has RLS and tests: a user can edit only their own reviews and media, and only published rows are public.

## 0d. Lead decision of 3 Dec 2026, overrides 0, 0b and 0c where they conflict.
The new site matches the old site in legacy/ exactly: no redesign, no improvements. Where a lead reference screenshot and the old page differ, the old page wins. Old pages are layout references only. Content stays real or labelled sample. The home page is white: logo, one search field with a voice button and the round go button, and a Nearby panel. There is no Home button in the header. The logo links to /. The admin and supplier panels use the old admin look: dark left sidebar with collapsible groups, white top bar with logo, View Website, Account and Logout. A chatbot is in scope. Destination pages carry full detail. Each section is built in its own branch from its own prompt.

## 0e. Owner decision of 10 Dec 2026 (overrides section 2 where it lists apps/admin)
The admin and supplier panels move into `apps/web` under `/admin` and `/supplier`, and there is no separate Vercel project. This overrides section 2 where it lists `apps/admin`.

Read this file completely before every task. These rules override your defaults.
If a task conflicts with a rule here, stop and say so instead of working around it.

## 1. What we are building
LetGetGo (letgetgo.com) is a Kerala-first travel platform: AI-planned trips, fixed-price verified
transfers, a shared Trip Space for groups, and enquiry-to-booking via WhatsApp/UPI.
It is not a flight or hotel inventory owner. Flights and hotels are offered through licensed partner data, affiliate
deep links, or our own catalogue (see section 3b). It never shows a flight or hotel price that did not come from one of those sources.
It is one of three sister brands (LetGetGo, Thrillworth, LetGetCare) that will share one backend,
so keep shared code in `packages/` and brand-specific code in `apps/`.

The folder `legacy/` is the visual and UX source of truth. Rebuild each page in `apps/web` to match it closely
(see `docs/legacy-migration.md` for the page-by-page mapping). Never edit or delete `legacy/`. Do not copy its code, jQuery
or CSS: rebuild with the new stack. Copy only text and images that `docs/legacy-audit.md` marks as company-owned
(the logo is provided by the lead). Images and names from other companies (Tripadvisor, Goibibo, airlines, Ritz-Carlton, OYO,
eDreams) are never used; replace them with owned or licensed material, or with clearly labelled placeholders.
Migrate one legacy page at a time, then mark it migrated in `docs/legacy-migration.md`.

## 2. Stack (do not substitute without asking)
- Monorepo: pnpm + Turborepo. `apps/web` (public site), `apps/admin` (admin + supplier),
  `packages/ui`, `packages/db`, `packages/config`, `services/ai` (FastAPI, Python 3.12).
- Web: Next.js (App Router) + TypeScript strict, Tailwind CSS, shadcn/ui primitives (restyled, never left default),
  GSAP + ScrollTrigger, Lenis (smooth scroll), Motion (Framer Motion) for UI state animation,
  MapLibre GL for maps.
- Data: Supabase (Postgres, Auth, Storage, Realtime, pgvector). Row Level Security on every table.
- AI service: FastAPI + Pydantic. LLM provider hidden behind one `LLMClient` interface; model name from env.
- Payments: Razorpay (test mode until told otherwise). Email: Resend. Analytics: PostHog. Errors: Sentry.
- Forms: react-hook-form + Zod. Server state: TanStack Query only where needed; prefer Server Components.
- Add a dependency only if you can justify it in one sentence in the PR description.

## 3. Design rules
Brand feel: the existing LetGetGo look. White page, navy and red brand colours, pill-shaped buttons, rounded white cards,
Poppins and Quicksand type, a grey-blue ground behind result lists. Match the legacy screenshots and pages closely.

Tokens live in `packages/ui/tokens.css`. Never hard-code colours, radii or font sizes in components.
- Navy `#042859`, Red `#d32027`, Blue `#0d6efd` (search button), Mid-blue `#386c99`, Ink `#212529`, Muted `#6c757d`,
  Line `#e6e6e6`, Ground `#e8edf3`, White `#ffffff`. Take exact values from the legacy CSS and put them in tokens.
- Fonts: Poppins (body, headings) and Quicksand (accents), self-hosted. Malayalam: Noto Sans Malayalam. Fluid type with `clamp()`.
- The navy-to-red gradient is an approved brand element for the search band, the Login and BOOK buttons, the logo, the footer, the "LetGetGo....?" call-to-action band and the AI planner page background (all shown in the lead's reference screens, section 0b). Nowhere else.
  No other gradients. No purple or pink gradients, glow blobs, glassmorphism or neon.
- Icons: one consistent line-icon set (Lucide or Unicons-style). No emoji.
- Layout and components for every page the legacy covers (home, flight search, results with filter sidebar, flight details with
  tabs, booking checkout with fare summary, hotel list, hotel gallery, hotel booking, destination guide): follow the legacy layout.
  Do not redesign these pages. Improve only accessibility, responsiveness and states.
- Pages the legacy does not cover (Trip Space, AI planner, transfers, driver portal, journal): use the same tokens and
  components so they look like part of the same product.
- Results, checkout and admin screens are dense by nature; the generous spacing rules do not apply to them.
  Marketing sections (landing, destination guide, journal) keep roomy section padding of `clamp(64px, 10vh, 160px)`.

Hard bans (reject your own output if it contains any):
- Lorem ipsum, "Revolutionize", "Seamless", "Unlock", "Elevate", "Empower", "Your journey begins".
- Fake prices, fake availability, fake reviews or review counts, fake testimonials, fake logos, AI-generated people, stock filler.
  The only exception is labelled demo data under section 3b, which must follow every demo rule there.
- Third-party brand assets or names (OYO, eDreams, Booking, Tripadvisor, Goibibo, airline logos, hotel chains) unless a licensed
  partner agreement for that asset is recorded in `docs/legacy-audit.md`.
- Leftover legacy placeholder text ("Spread the Festivals Cheers!", "Eg.stephen", "UK - 886", "Why book with eDreams?").

Conversion rules (this product must sell):
- Show the real price or "from" price on every result and detail screen. No hidden fees; show the total.
- One primary action per screen. A persistent WhatsApp button on mobile with the page context pre-filled.
- Trust signals must be real and specific. Never filler badges.
- Every booking step shows cancellation and refund terms in plain words, and the form never asks for more than it needs.

Copy: short, specific, concrete. Use real place names. Use placeholders only where marked `TODO(content)` and list them in the PR.

## 3b. Flights and hotels (data sources)
- Both go through one interface each (`FlightProvider`, `HotelProvider`) selected by env (`FLIGHT_PROVIDER`, `HOTEL_PROVIDER`).
  Implementations: `demo` (now), `partner` (when the lead supplies an API or feed), and for hotels `catalogue` (our own admin-managed rows).
  Pages only talk to the interface, so switching from demo to a real source changes env and one adapter, never the UI.
- Demo mode (approved by the lead for the UI phase): the full flight and hotel journeys run on sample data so the UI can be
  reviewed end to end. Demo rules, all mandatory:
  1. Every demo page shows a visible "Demo data: not real fares or availability" banner, and every demo price carries a "Sample" label.
  2. Sample data lives in one folder (`packages/db/seed/demo/`) and, for hotels, in rows flagged `is_demo = true`, so it can be removed in one step.
  3. Use invented names only: fictional airlines ("Sample Air"), fictional hotels and IATA-style codes. Never real airline, hotel or
     brand names, logos or photos. Photos are labelled placeholders until owned or licensed images exist.
  4. A demo booking never takes payment, never sends a real confirmation to a supplier, and ends on a page that says it is a demo.
  5. A production build refuses to start with `demo` selected unless `ALLOW_DEMO_IN_PRODUCTION=true` is set by the owner.
  6. The completion report lists every screen that still shows demo data, and the adapter that replaces it.
- Real mode: a licensed partner API or an affiliate deep link. If no provider is configured and demo is off, the page renders the
  full UI with a "Search through our partner" state and never shows invented fares.
- Booking of hotels and flights in real mode goes through the same request, ops confirmation, payment and record flow as transfers,
  unless a partner handles checkout. The user always sees the total, the cancellation terms and who the seller is.
- Airline names are shown as text and IATA codes unless the partner supplies licensed logos.

## 4. Motion rules
- Every public marketing page gets one signature interaction (see `docs/page-specs.md`) plus the liveliness set below; admin and driver pages stay restrained.
- Easing: custom cubic-bezier, never default linear/ease. Durations 200–700 ms for UI, longer only for scroll scenes.
- Scroll: Lenis + GSAP ScrollTrigger. Always clean up on unmount. Never animate layout properties; use transform/opacity.
- Respect `prefers-reduced-motion`: provide a calm fallback for every animation.
- Preload critical assets behind a short branded loader only on first visit; never block content more than 1.5 s.
- No parallax that causes nausea; no scroll-jacking that breaks native back/forward or anchor links.
- Section settling (public marketing pages only, desktop with a mouse): `scroll-snap-type: y proximity` with
  `scroll-snap-align: start` on full sections. Scrolling stays free; a section settles into place only when it is
  nearly there. Never use `mandatory`. Off on touch devices, on reduced motion, on admin and driver pages, and on
  any pinned scroll scene.
- Hero pointer parallax: desktop only, max 12 px layer travel, via transform, removed on reduced motion.
- Build order: motion is its own slice, after the page works with real data. Pages must look correct with all motion off.

Liveliness (the lead and the product owner want a lively, modern site, not a static one). On public marketing pages, every
section has at least one considered motion moment, always transform/opacity only, always with a reduced-motion fallback:
- Hero: photo crossfade with a slow zoom (Ken Burns, max 6%), headline lines rising in with a mask reveal, price counting
  to its value, sentence-builder words highlighting as the user fills them, destination cards with a progress line.
- Scroll: text reveals by line, images unmasking from a clip-path, horizontal drag or scroll rail for routes, a pinned
  route scene that draws the trip on the map, numbers that count up, and a gentle section colour change (paper to green).
- Interaction: magnetic primary button (desktop, small travel), cursor-following photo on route rows, row hover that
  shifts type and reveals a photo, page transitions as a short fade or wipe, skeleton shimmer for loading.
- Mobile: swipeable destination cards and tap feedback; no heavy scroll scenes. Keep Lighthouse mobile Performance at 85 or more.
- Limits still apply: no purple/pink gradients, no glow blobs, no glassmorphism, no neon, no scroll-jacking, no motion
  that blocks content, and nothing animated on admin or driver pages beyond hover, focus and loading states.

## 5. It must actually work (definition of done)
A task is NOT done until all of these are true, and you report the evidence:
1. `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm build` all pass.
2. The feature works end-to-end against the real Supabase project (local or dev), not mocked data,
   unless the task explicitly says mock.
3. Every screen has loading, empty, error and success states, and every form has validation messages.
4. Works at 360 px, 768 px and 1440 px. Test on mobile width first: most users are on phones over 4G.
5. Keyboard reachable, visible focus, alt text, colour contrast AA, semantic HTML, labelled inputs.
6. Lighthouse mobile: Performance ≥ 85, Accessibility ≥ 95. Images via `next/image`, fonts self-hosted with `font-display: swap`.
7. A Playwright test covers the main user path of the feature.
8. No console errors or warnings in the browser.
Never claim something works unless you ran it. If you could not run it, say so.

## 6. Code rules
- TypeScript strict, no `any`, no `@ts-ignore` without a comment explaining why.
- Validate every external input with Zod (web) or Pydantic (AI service), on the server.
- Secrets only in env vars; never commit `.env*`. Provide `.env.example` with every variable documented.
- RLS policies written with every migration; test them (user A cannot read user B's rows).
- Money in integer paise. Dates in UTC in the DB, shown in Asia/Kolkata. Phone numbers in E.164.
- Migrations only via Supabase migration files; never edit the database by hand. Applied migrations are never edited, only new numbered migrations added (e.g. 0007_*.sql). Never rewrite, edit or delete applied migration files.
- Small, composable components; one responsibility each. No file over ~300 lines.
- No dead code, no commented-out code, no `console.log` left behind.
- Server Components by default; `"use client"` only when needed.

## 7. AI feature rules (apply to everything in `services/ai`)
- Landing AI search (intent router): the visitor types free text; the service returns structured JSON with `intent`
  (flight, hotel, transfer, group_trip, itinerary, package, destination, unknown), extracted fields (places, dates, people, budget)
  and a confidence value. The web app then redirects to the matching page with the fields prefilled. Low confidence or `unknown`
  shows two or three suggested pages instead of guessing. The router never books, prices or invents inventory. Keyword rules
  are the fallback when the model times out. Needs 20 or more eval prompts, including group, package and itinerary cases.
- The model may only recommend things that exist in our database (places, stays, transfers, packages).
  It must never invent prices, availability, opening hours, phone numbers or reviews.
- All prices and availability shown to users come from the database, never from model text.
- Use structured output (JSON schema) for planners and quotes; validate before it reaches the UI.
- The AI may suggest and prepare actions. It must never book, pay, cancel or message a supplier
  without an explicit user confirmation step.
- Label estimates as estimates. Show the sources used for each suggestion.
- Medical, legal and visa questions: give general information only and route to a human. (Matters later for LetGetCare.)
- Per-user rate limits, a monthly spend cap from env, and request logging (without personal data).
- Every AI feature ships with an eval file of ≥ 20 test prompts and expected properties; run it before merging.
- Stream responses to the UI. Handle model timeouts with a graceful fallback message.

## 8. Privacy and legal
- Collect the minimum personal data. Purpose-specific consent checkbox for marketing. DPDP Act aware.
- Clear pricing, cancellation and refund text on every booking step.
- Do not state a property or driver is "certified" or "verified" unless that status exists in the database.

## 8b. Git rules
- Branches: `main` (stable, never commit directly), `develop`, and `feature/<slice-name>` for each task.
- Commit small and often with clear messages. Open every change against `develop`.
- Never force-push, never rewrite history on `main` or `develop`, never delete `legacy/`.

## 9. How to work
1. Plan first. Write a short plan listing files to create/change and wait for approval when the task is larger than one component.
2. One task = one branch = one focused change. Do not refactor unrelated code.
3. Before writing UI, re-read section 3 and `docs/page-specs.md` for that page.
4. After finishing, open the page in the browser tool, check desktop and mobile widths, and attach screenshots.
5. End every task with: what changed, how to run it, what you tested, what is still TODO.
6. If requirements are ambiguous, ask one specific question instead of guessing.
