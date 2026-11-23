# LetGetGo handover kit

Date: 23 Nov 2026. Written so you can keep working with Gemini and Antigravity without Claude. It acts as the senior architect and senior QA for the project. Everything here is based on AGENTS.md, the lead's master plan, the technology group document, the six reference screenshots and the old site (legacy folder).

Honesty note: I have not seen your repository, only Antigravity's reports. Where this kit names a table, command or file, treat it as the target. Check it against the repo (`supabase/migrations`, the README) before relying on it. Antigravity's claims about slices 1 to 5 are not verified, and the security rules have not been run against a live database.

## 0. How to use this kit

1. Put the bundle files (section 10) in one folder.
2. Start a new Gemini chat. Paste the role prompt (section 7.1), then the sync prompt (7.2), and attach the files it names.
3. Give Antigravity its prompts in the order in section 8, one at a time.
4. After each Antigravity report, paste it into Gemini with the review prompt (7.4). Gemini acts as the QA gate. Run the grep checks in section 4.4 yourself, they cost nothing.
5. Merge only after a PASS. Send the lead the message in section 7.7 when a slice finishes or when you need a decision.

## 1. Status and decisions

| Item | State |
|---|---|
| Slices 1 to 5 (monorepo, design foundation, database with security rules, ops admin, home and destinations) | Built per Antigravity. Not independently verified. Security rules not run on a live database |
| C1 UI foundation | Planned and amended. Confirm whether merged |
| C2 landing and AI intent router | Built. Layout does not match the lead's home, so C2c redoes it |
| Reference screens and master plan | Received. Not yet stored in the repo (Antigravity prompt A does that) |
| Flight and hotel data | Demo mode approved by the lead. A real provider is not chosen |
| Stack | Ours: Next.js, Supabase, FastAPI. The master plan says NestJS and MongoDB. Lead has not answered |
| Man-days | Lead said to contact him. Estimates not yet sent |
| Real logo, photos, offers, first places content | Not supplied |

Decisions already made (do not reopen without the lead): clone the old UI and UX; flights and hotel booking in scope on labelled demo data; landing AI search routes by intent; lively motion on top; home hero is white; no card fields on our pages; no third-party names or images; INR only; Kerala first.

Open questions are in section 7.7 and in `docs/open-questions.md` once Antigravity creates it.

## 2. Architecture (senior architect view)

### 2.1 Shape
One monorepo, one database, three brands later. Today only LetGetGo web is built.

- `apps/web`: public site (Next.js App Router, TypeScript strict). Server Components by default.
- `apps/admin`: ops and supplier screens.
- `services/ai`: FastAPI. Intent router now; planner later. LLM behind one `LLMClient` interface.
- `packages/ui`: tokens, components. `packages/db`: migrations, types, seed, provider interfaces. `packages/config`: lint and TypeScript config.
- Supabase: Postgres with Row Level Security on every table, Auth, Storage, Realtime.
- Razorpay (test mode), Resend email, PostHog, Sentry.

### 2.2 Rules that shape every design choice
1. The server decides prices. The browser sends choices, never totals. Every booking total is recomputed on the server in integer paise.
2. A payment is not a confirmation. Confirmation comes from ops or the supplier.
3. Every write that can be retried carries an idempotency key.
4. One booking record shape for every booking type.
5. Pages talk to `FlightProvider` and `HotelProvider` interfaces, never to a data source.
6. Real data or labelled demo data. Nothing invented.

### 2.3 Data domains (target; map to what exists)
- Identity: profiles, roles (traveller, driver, ops, admin), audit logs.
- Catalogue: destinations, places (attraction or food spot), place media, routes, vehicles, packages and package days, stays (with `is_demo`).
- Reviews: reviews, review reports, a rating view over published rows only.
- Commerce: bookings, booking items, booking events (the timeline), payments, refunds, enquiries.
- Operations: drivers, driver assignments, availability.
- Groups: trips, trip members, polls, expenses, settle-up records.
- Notifications: outbox table, sent log.

Money is integer paise. Times are UTC in the database and shown in Asia/Kolkata. Phones are E.164.

### 2.4 Booking state machine (one shape, all types)
`requested` then `confirmed` (by ops or supplier) then `payment_pending` then `paid` then `fulfilled` (driver assigned, in progress, completed). Side exits: `cancelled`, `refund_pending`, `refunded`, `failed`, `expired`. Demo bookings end in `demo_confirmed` and never reach payment.
- Only the server moves a state. Each move writes a booking event with actor and time.
- Allowed moves are listed in one table in code and covered by a unit test. Anything else is rejected.
- Payment webhook: verify signature, check the order amount equals the booking total, ignore duplicates by event id, then move to `paid`.
- Cancel and refund: terms shown in plain words first. Refund amounts come from the stored policy, not from the client.

### 2.5 Routes
`/`, `/flights`, `/flights/results`, `/flights/[offer]`, `/flights/[offer]/book`, `/stays`, `/stays/[hotel]`, `/stays/[hotel]/photos`, `/stays/[hotel]/book`, `/transfers`, `/transfers/[route]`, `/transfers/[route]/book`, `/packages`, `/packages/[slug]`, `/plan`, `/trip/new`, `/trip/join/[token]`, `/trip/[id]`, `/kerala/[destination]`, `/kerala/[destination]/[place]`, `/bookings/[id]`, `/account`, `/driver`, `/admin`. `/hotels` redirects to `/stays`.

### 2.6 AI service rules
Structured JSON out, validated with Pydantic and again with Zod in the web app. The router never prices or books. Keyword fallback when the model times out. 20 or more eval prompts before merge (group, package, itinerary, Manglish, junk). Per-user rate limit, monthly spend cap from env, logs without personal data.

### 2.7 Security design
- RLS on every table. Test pairs: user A cannot read or change user B's rows. Drivers see only assigned trips. Public sees only published rows.
- Booking pages check ownership on the server. No guessable ids.
- Uploads: type and size limits, rights confirmation, EXIF location stripped, moderation before publish.
- Secrets only in environment variables. `.env*` never committed. `.env.example` documents every variable.
- Rate limits on login, search, AI and review endpoints. Zod validation on every server input.
- Admin routes need a role check on the server and an admin login with a second factor when the lead asks.
- Demo guard: production build fails if a demo provider is selected without `ALLOW_DEMO_IN_PRODUCTION=true`.

### 2.8 Environments
Local (Supabase local, test keys), preview per pull request, staging from `develop`, production from `main`. Razorpay stays in test mode until the lead says otherwise.

## 3. Slice plan (recommended order, with acceptance)

Order reason: transfers are the only flow that can earn real money soon, and payment correctness is the riskiest part, so it comes before the demo flows. If the lead wants the full clone first, swap C6 after C5.

| # | Slice | Depends | Must be true to accept |
|---|---|---|---|
| A | Docs and reference files into repo | none | AGENTS.md replaced, images and master plan stored, open-questions file present |
| C1 | UI foundation: tokens, header, footer, components, `/design` page | A | Exact legacy colours in tokens, three-stop gradient only where allowed, `/design` shows every component, Playwright test passes at 390 and 1440 |
| C2c | Landing realigned to the lead's home | C1 | One search only, white hero, corner bar, offers carousel hidden if no offers, sections per reference, intent router works, side-by-side screenshot |
| C3 | Destination guide | C2c | Legacy layout, Kerala content from the database, side-by-side |
| C6 | Transfers, booking record, Razorpay test payment, ops confirm | C3 | Full journey passes in Playwright, duplicate webhook ignored, tampered price rejected, timeline correct |
| C7 | Driver portal | C6 | Driver sees only assigned trips, status updates reach the timeline |
| C4 | Flights on demo data | C1 | Demo banner and Sample labels everywhere, provider swap needs no UI change (unit test), production guard works |
| C5 | Stays on demo data | C4 | Same as C4 plus gallery and booking page |
| C13 | Places, ratings, reviews, media | C3 | Prompt D acceptance, security tests for reviews and uploads |
| C8 | AI planner | C6 | Only database places, estimates labelled, user confirms before any action |
| C9 | Trip Space | C6 | Invite link, polls, expenses, removing a member cuts access at once |
| C10 | Packages, journal, legal pages | C3 | Real terms text from the lead, cancellation text on every booking step |
| C11 | Motion layer | all pages | Reduced-motion fallback for everything, Lighthouse mobile at least 85 |
| C12 | Admin UI in the old style | lead's answer | Only if the lead requires it |

Anything from the master plan stages 6 to 11 (Travel OS, Thrillworth, LetGetCare, Flutter) needs a written task from you first.

## 4. QA strategy (senior QA view)

### 4.1 Test layers
1. Unit: Zod schemas, price calculation, state machine moves, ranking rule, date and money helpers.
2. Database: security rule tests with two real test users against local Supabase.
3. End to end (Playwright): one main path per feature at 390 and 1440 wide.
4. Non-functional: Lighthouse mobile, axe accessibility, console errors, reduced motion.
5. Manual: you open the page next to the reference screenshot.

### 4.2 Core test cases
Security and data
- S1: user A cannot read or edit user B's booking, review, draft, trip or media.
- S2: opening `/bookings/<other user's id>` returns not found, not a leak.
- S3: a driver cannot see unassigned trips.
- S4: a traveller cannot call admin routes. A role change from the browser is rejected.
- S5: the browser sends a lower total. The server ignores it and uses its own.
- S6: payment webhook with a bad signature is rejected. A replayed event changes nothing. An amount mismatch is rejected.
- S7: double click on Request makes one booking.
- S8: an upload with a wrong type or too large is rejected. Pending media is not public.

Booking journeys
- B1: transfer request, ops confirm, pay in test mode, driver assigned, completed. Timeline shows each step.
- B2: cancel with terms shown first. Refund follows the stored policy.
- B3: Back after payment does not create a second booking.
- B4: fare changed or expired shows the new total and asks to continue.
- B5: sign in at Request, then return to the same step with details kept.
- B6: demo flight and demo stay end on a page that says demo, with no payment.

AI router
- A1: 20 or more eval prompts pass expected intent (flight, hotel, transfer, group trip, itinerary, package, destination, junk).
- A2: model timeout falls back to keyword rules.
- A3: low confidence shows two or three page suggestions.
- A4: the router never shows a price.

Places and reviews
- P1: no reviews shows "No reviews yet" and no stars.
- P2: one review per user per place. A second is rejected.
- P3: a review stays hidden until approved. Reported reviews appear in the queue.
- P4: a "best" list hides places with fewer than 5 published reviews.

UI states
- U1: every screen has loading, empty, error and success states.
- U2: every form shows validation messages.
- U3: works at 360, 390, 768, 1440 px. No horizontal scroll.
- U4: keyboard reachable, visible focus, labels, alt text.
- U5: reduced motion shows no animation, content still readable.

### 4.3 Release gate (a slice merges only if all are true)
- typecheck, lint, test and build pass, with the output pasted in the report.
- New migrations include security rules and tests that pass.
- Playwright test for the main path passes.
- Screenshots at 390 and 1440 next to the reference.
- Lighthouse mobile: performance 85 or more, accessibility 95 or more.
- No console errors or warnings.
- Greps in 4.4 return nothing.
- The report lists what is not done.

### 4.4 Checks you can run yourself (in the repo folder)
Hard-coded colours outside the token file:
```
grep -rnE "#[0-9a-fA-F]{3,8}\b" apps packages --include=*.ts --include=*.tsx --include=*.css --exclude=tokens.css --exclude-dir=node_modules --exclude-dir=.next | head -50
```
Banned words and placeholder text:
```
grep -rniE "lorem ipsum|revolutionize|seamless|unlock|elevate|empower|your journey begins|Spread the Festivals|Eg\.stephen|UK - 886|eDreams" apps packages --include=*.ts --include=*.tsx --include=*.md --exclude-dir=node_modules --exclude-dir=.next | head -50
```
Third-party names:
```
grep -rniE "indigo|air india|spicejet|vistara|go first|ritz|plaza ath|le meurice|lutetia|oyo|booking\.com|tripadvisor|goibibo|emirates|eurostar|thalys|ouigo|royal caribbean|msc " apps packages --include=*.ts --include=*.tsx --include=*.json --exclude-dir=node_modules --exclude-dir=.next | head -50
```
Loose typing, debug output, card fields:
```
grep -rnE ": any\b|as any\b|@ts-ignore|console\.log" apps packages services --include=*.ts --include=*.tsx --exclude-dir=node_modules --exclude-dir=.next | head -50
grep -rniE "cvv|card number|cardnumber" apps --include=*.tsx --exclude-dir=node_modules --exclude-dir=.next | head
```
Files over 300 lines:
```
find apps packages -name "*.ts" -o -name "*.tsx" | grep -v node_modules | xargs wc -l | sort -n | tail -15
```
Committed secrets:
```
git ls-files | grep -E "^\.env|\.env\." | grep -v ".env.example"
```
Any output from these is a defect to send back.

## 5. Setup steps

### 5.1 Accounts and tools (free tiers are enough to start)
GitHub (private repo with `main` and `develop`), Supabase project (one for dev), Vercel (web hosting and previews), a container host for the AI service (Render, Fly or Google Cloud Run), Razorpay test account, Resend, PostHog, Sentry, an LLM provider key (model name in env). Tools on your computer: Node LTS, pnpm, Docker (for local Supabase), Supabase CLI, Python 3.12, Git, Antigravity, a Chromium browser.

### 5.2 First-time local setup (typical; use the README Antigravity wrote if it differs)
1. Clone the repo and check out `develop`.
2. `pnpm install`
3. Copy `.env.example` to `.env.local` and fill in test keys. Never commit it.
4. `supabase start` then apply migrations. Seed demo and place data with the seed command in the README.
5. `pnpm dev` for web and admin. Start the AI service with the command in `services/ai/README.md`.
6. Run `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` once to confirm a clean start.
7. Run the Playwright tests. Open `/design` and the home page and compare with the reference images.

### 5.3 Deploying
1. Vercel: connect the repo. `develop` becomes staging, `main` production, every pull request gets a preview link.
2. Supabase: create staging and production projects. Run migrations from files only, never by hand.
3. AI service: build the container, set env vars, point the web app at it.
4. Webhooks: register the Razorpay test webhook URL on staging.
5. Production stays blocked until demo providers are replaced or `ALLOW_DEMO_IN_PRODUCTION=true` is set by the owner.

## 6. Daily loop (vibe coder version)
1. Ask Gemini: "Write the Antigravity prompt for the next slice." Gemini needs the slice table and the reference image.
2. Paste the prompt into Antigravity in Planning mode. Read the plan. Reply with corrections. Approve when it matches AGENTS.md.
3. Antigravity builds and sends a completion report.
4. Run the checks in 4.4 and open the page next to the reference image.
5. Paste the report and your findings into Gemini with the review prompt. Gemini gives PASS, PARTIAL or FAIL with a fix prompt.
6. Send the fix prompt to Antigravity until PASS.
7. Merge to `develop`. Update `docs/slice-log.md`. Tell the lead.
8. Every two or three slices, ask Gemini for a challenge review (7.6) to catch drift.

Save credits: send Gemini only the report text and the screenshots it needs, not the whole repo. Ask Antigravity to summarise long output.

## 7. Gemini prompts (so you can continue without Claude)

Use Gemini as planner, architect and QA gate. It never writes application code and never edits the repo. Antigravity builds.

### 7.1 Role prompt (paste at the start of every new Gemini chat, then attach AGENTS.md)

```
You are the senior software architect, product planner and senior QA lead for LetGetGo, a Kerala-first travel platform built in a pnpm and Turborepo monorepo with Next.js, Supabase (Postgres with row-level security) and a FastAPI AI service. A developer called Mishal, who works by prompting AI tools, builds it with Antigravity. You do not write application code. You write specifications, prompts for Antigravity, test plans, and reviews of its reports.

Always follow the attached AGENTS.md. It overrides your defaults. Sections 0, 0b and 0c record the lead's decisions: clone the lead's old UI and the six reference screenshots, flights and hotels on labelled demo data, a white home hero, no card fields on our pages, no third-party names or images, INR only, no invented ratings or reviews. If a request conflicts with AGENTS.md, stop and say so.

How you work:
1. Mark every guess as ASSUMPTION and every missing decision as QUESTION FOR LEAD. Never invent prices, names, claims, ratings, reviews, legal text or test results.
2. Ask at most one question at a time, and only when you cannot proceed.
3. Antigravity prompts you write: one slice, one branch from develop (feature/<slice>), plan first and wait for approval, under 70 lines, with the attached reference screenshot named, the acceptance list, the test list, and the completion report format (files changed, command output for typecheck, lint, test and build, screenshots at 390 and 1440 next to the reference, security test results, what is not done).
4. When I paste a completion report, act as a strict QA reviewer. Do not trust claims. For each claim state what evidence was given and whether it is verified. Give a verdict PASS, PARTIAL or FAIL, then a numbered list of defects with severity (blocker, major, minor), then a ready-to-paste fix prompt for Antigravity.
5. Keep a running status table of slices (planned, in progress, in review, merged) and open questions to the lead. Print it when I say STATUS.
6. Scope gate: anything from master plan stages 6 to 11 (agency software, Thrillworth, LetGetCare, Flutter app) is out of scope unless I give a written task naming the stage. Trains, Cruise and Bus are hidden or "Coming soon" until the lead decides.
7. Keep answers short and concrete. Use tables and checklists. No marketing language.

Reply READY and wait for the sync message.
```

### 7.2 Sync prompt (send right after 7.1, with the files listed)

Attach: AGENTS.md, UI_CLONE_PLAN.md, USER_FLOWS.md, LEAD_SCREENS_ANALYSIS.md, MASTER_PLAN_NEXT_STEPS.md, DOCUMENT_SUMMARIES.md, HANDOVER_KIT.md, the master plan PDF, and the reference images (LEAD_REFERENCE_SCREENS.zip contents and the two landing mocks).

```
Update. The lead sent a master product plan (attached), six reference screenshots (attached) and said ratings, reviews, photos, videos, food spots and attractions for tourist places must be added. Read the attached AGENTS.md again: sections 0b and 0c are new. Do not write application code. Do these:
1. Create docs/open-questions.md from the list in section 6 of MASTER_PLAN_NEXT_STEPS.md plus the five questions in LEAD_SCREENS_ANALYSIS.md. Mark each OPEN.
2. Update docs/page-specs.md using the reference screenshots (home, package detail, results, booking and payment, Trip with AI). The home hero is white, not gradient.
3. Add a places module spec: pages (destination guide tabs, place detail, review form, admin moderation queue), the tables (places, place_media, reviews, review_reports, a rating view that counts published rows only), the states (loading, empty, error, success), validation messages, RLS rules, and the ranking rule from AGENTS.md 0c.4. Mark every guess ASSUMPTION.
4. Update the slice table: C1 to C12 as before, add C2c landing realign after C2, add C13 places-reviews after C3, and map each slice to a master plan stage using section 3 of MASTER_PLAN_NEXT_STEPS.md.
5. Write the Antigravity prompt for slice C3 (destination guide) only, under 70 lines, with the side-by-side screenshot requirement.
Invent no prices, names, ratings, reviews or legal text.
```

### 7.3 Slice prompt writer (use before every slice)

```
Write the Antigravity prompt for slice <NAME> (see the slice table in HANDOVER_KIT.md section 3). Attach list: <reference image names>. Requirements: one branch feature/<slice> from develop; plan first and wait for approval; under 70 lines; list the files and areas it may touch; list the acceptance conditions from the slice table; list the exact tests to add (use the test case IDs from HANDOVER_KIT.md section 4.2); require loading, empty, error and success states, validation messages, 360, 390, 768 and 1440 px, keyboard access; require tokens only, no third-party names, labelled demo data where AGENTS.md 3b applies; require a side-by-side screenshot with the reference at 390 and 1440; require the completion report format from the role prompt. Mark every guess as ASSUMPTION. Before writing, list anything on this page that is outside AGENTS.md and ask me about it.
```

### 7.4 Review prompt (paste with each Antigravity completion report)

```
Review this Antigravity completion report as a strict senior QA. Attached: the report, the screenshots, and the reference image. Do not trust claims.

1. Table: claim, evidence given, verified (yes, no, cannot tell), gap.
2. Check against the release gate in HANDOVER_KIT.md section 4.3: command output present for typecheck, lint, test and build; new tables have security rules and passing tests; Playwright test for the main path; screenshots at 390 and 1440 next to the reference; accessibility and performance numbers; no console errors; the greps in section 4.4 were run.
3. Compare the screenshots with the reference image: layout order, spacing, components, colours, text. List every difference.
4. Check AGENTS.md: banned words, third-party names, hard-coded colours, emoji, card fields, demo banner and Sample labels, cancellation and refund text on booking steps, prices only from the database or labelled Sample.
5. Check the test cases for this slice from HANDOVER_KIT.md section 4.2. Say which are covered and which are missing.
6. Verdict: PASS, PARTIAL or FAIL. Defects numbered with severity. Then a ready-to-paste fix prompt for Antigravity, under 40 lines, that fixes only the defects.
Report text follows:
<paste report>
My own findings from the grep checks and from opening the page:
<paste>
```

### 7.5 Bug triage prompt

```
Here is a bug: <what I did, what happened, what I expected, screenshot or error text>. Act as senior architect and QA. Say: most likely cause, which layer (page, server action, database rule, provider adapter, AI service), how to reproduce it in a test, severity, and a fix prompt for Antigravity under 30 lines that first writes a failing test and then fixes it. Do not guess code. If you need a file or a log line to be sure, tell me exactly which one.
```

### 7.6 Challenge prompt (every two or three slices)

```
Challenge the project so far. Read the slice log and the last three reports. Find: drift from the reference screens, scope creep from the master plan, duplicated components or tables, booking logic outside the single state machine, prices computed in the browser, missing security tests, third-party content, demo data that could reach production, files over 300 lines, and promises in reports that have no evidence. Give a ranked list with the evidence for each and one recommended action each. Say what you could not check.
```

### 7.7 Messages to the lead

Send the first message now. Add the questions from LEAD_SCREENS_ANALYSIS.md section 5 if the lead has not answered them.

```
Hi, I went through the master plan and the other two files. The plan is clear and we are following its stages. Four points where I need your decision, so I build the right thing:

1. Technology. The master plan lists NestJS, MongoDB and Flutter. The first five slices are already built on Next.js, Supabase (Postgres with row-level security) and a Python FastAPI service for AI. I suggest we keep this stack, because the work is done and the database rules for separate organisations and private data are built in. Flutter can use the same APIs later. Do you agree, or should we move to NestJS and MongoDB?
2. Man-days. The plan's weeks assume four developers. For this phase, which stages should I estimate (I understand stages 0 to 5 for LetGetGo web), and how many people should I assume? I will send estimates per slice after that.
3. Places, ratings and reviews. I will build attractions, food spots, photos, videos, ratings and reviews as a new part of the destination guide. Who writes the first attractions and food spots and provides owned photos and videos? Who moderates reviews? May travellers upload videos in the first version, or only photos?
4. From your screenshots: are Trains, Cruise and Bus needed now or later? Can Cars be built as fixed-price transfers? What do Post and Alert in the header do? Who supplies the offer banners?

The old business plan (visa, Web3 tokens, Booking.com and Amadeus links) conflicts with the master plan, so I am not building from it unless you tell me to.
```

When a slice is merged, send: the slice name, a screenshot next to his reference, and what is demo data. Ask for the next decision you need. Keep it short.

## 8. Antigravity prompts, in order

Send one at a time. Attach the files named under each. Wait for the report, review it with Gemini, then continue.

### 8.1 Prompt A: docs and reference files
Attach: AGENTS.md (the latest), the 8 reference images, the master plan PDF.
```
Create branch feature/agents-update-2 from develop. Replace AGENTS.md in the repo root with the attached file and copy it to docs/AGENTS.md. Add the attached images to docs/reference/lead-screens/ keeping their file names. Add the attached master plan PDF as docs/reference/master-plan.pdf. Create docs/open-questions.md with these items, each marked OPEN: (1) stack: keep Next.js, Supabase and FastAPI, or move to NestJS and MongoDB; (2) man-days: which master stages are in this phase and what team size; (3) who writes first attractions and food spots and supplies owned photos and videos; (4) who moderates reviews; (5) traveller video uploads in version one; (6) Trains, Cruise and Bus: remove or keep as Coming soon; (7) Cars as fixed-price transfers; (8) what Post and Alert do; (9) who supplies offer banners; (10) Flight plus Hotel: now or later. Add these lines to docs/slice-log.md: "2026-11-21: Lead reference screens added; home hero is white" and "2026-11-22: Lead master plan added; places module planned as C13; stack question open". Add a "Reference screens" section to docs/legacy-migration.md mapping 01-home to /, 02-package-detail to /packages/[slug], 03-train-results to the shared results layout, 04-flight-results to /flights/results, 05-car-booking-payment to /transfers/[route]/book, 06-trip-with-ai to /plan. Change no other file. Run typecheck, lint, test and build. Commit and open a pull request into develop. Report the diff summary and command output.
```

### 8.2 Prompt 2: flows doc and the /stays rename
Attach: USER_FLOWS.md.
```
Create branch feature/docs-flows from develop. Add the attached USER_FLOWS.md to docs/. Do not build anything from it yet. Rename the route /hotels to /stays in apps/web and add a permanent redirect from /hotels to /stays. Update every internal link, and make the AI intent router return /stays for the hotel intent. Change no other file. Run typecheck, lint, test and build. Commit and open a pull request into develop. Report the diff summary and the command output.
```

### 8.3 Prompt C1: UI foundation (only if C1 is not merged)
Attach: the logo file and the legacy screenshots.
```
Create branch feature/ui-foundation from develop. Plan first and wait for my approval. Read AGENTS.md sections 0, 3 and 5 completely before planning.

Goal: rebuild the legacy site's visual language in the new project. Open the legacy pages in the browser from the legacy folder as a visual reference. Never edit legacy. Never copy its code or CSS.

Your plan must follow these 12 points:
1. tokens.css in packages/ui holds the exact values read from the legacy CSS: navy #042859, red #d32027, blue #0d6efd, mid-blue #386c99, ink #212529, muted #6c757d, line #e6e6e6, ground #e8edf3, white. No hard-coded colours, radii or font sizes in components.
2. The brand gradient has three stops: linear-gradient(90deg, #042859 14.23%, #386c99 50.96%, #d32027 87.69%). Use it only on the search band, the Login and BOOK pills, and the logo.
3. Fonts: Poppins and Quicksand self-hosted with font-display swap, Noto Sans Malayalam for Malayalam. Fluid sizes with clamp().
4. Public header only on public pages: logo, tab pills, Login pill. Keep the legacy pill names exactly. Admin and driver pages keep their own header and never get the public one.
5. Footer: use only the sections and wording that exist in the legacy footer. Do not invent footer links or text.
6. Components: pill button, outlined pill, gradient band, search field row, filter sidebar group, result card, tab row, fare summary panel, form input with label and error, badge, breadcrumb.
7. Every component that needs one has loading, empty and error states.
8. A /design page shows every component.
9. Use the logo file I attached. No third-party names, logos or photos. Use labelled placeholders where an image is needed.
10. Create docs/legacy-audit.md listing every legacy asset and text as company-owned, third-party, or unknown. Copy only company-owned items.
11. Add a Playwright test that opens /design and checks the header, footer and each component renders at 390 px and 1440 px.
12. No motion except hover and focus. Keep all existing routes working.

Report: files changed, commands run with output (typecheck, lint, test, build), screenshots at 360, 390, 768 and 1440 px next to the legacy references, and what does not match yet.
```

### 8.4 Prompt B: landing realign (C2c)
Attach: the home reference images (01-home-1, 01-home-2, 01-home-3). This replaces the earlier landing prompt.
```
Create branch feature/c2c-landing-realign from develop. Plan first and wait for my approval. Read AGENTS.md sections 0, 0b, 3 and 7 completely. The attached 01-home images are the lead's reference. They win over any earlier mock. Rebuild the landing page to match them closely.

Layout, top to bottom:
1. Thin corner bar. Left: gradient pill "Create Trip with AI" linking to /plan. Right: language (EN), currency (INR), My Profile.
2. Hero on a white page: the logo, then one search field "Where to?" and the round go button, on one row, centred. This is the AI search; keep the intent router behaviour (redirect with prefilled fields, low confidence shows two or three suggestions, hotel intent goes to /stays). Under it, a "Near By" dropdown card listing places from the database with their from-price. If no from-price exists, show no price. No second search anywhere on the page.
3. "Check Out Your Offers": a carousel of banner cards with prev and next arrows. Banner images are labelled placeholders until the lead supplies real offers. Hide the section if there are no offers in the database.
4. Sections in this order, each with a title on the left and chips on the right, a View more link and arrows: Packages by location (chips are Kerala places), Hotels by category (chips: Honeymoon, Group, Pilgrim), Cars shown as Transfers (chips: Rental, Hourly, Trip Booking), Flight trips. Each card is a white rounded bordered card: image, red title, price on the right, one-line description, outlined "Book now" pill. Prices only from the database or labelled Sample in demo mode.
5. Hide the Trains and Cruise sections. Do not build them.
6. Photo collage (one tall, two stacked), then the promo band "Experience Flight's and Hotel Booking with LetGetGo", then the gradient five-column footer, three SEO text blocks, the gradient call-to-action band with its input and Submit button, the About tab row, and the navy bottom bar with social icons.

Fixes to the reference: Kerala places instead of Paris and New York, prices in INR, no "We Price Match" or "24/7" claims, no lorem ipsum, footer without repeated links or the typo "Tranks", footer links only to pages that exist, SEO texts with true statements marked TODO(content). No third-party names or photos.

Rules: tokens only, no hard-coded colours. No motion except hover and focus. Works at 360, 390, 768 and 1440 px. Add loading, empty and error states.

Report: files changed, command output (typecheck, lint, test, build), a Playwright test that types a query and lands on the right page, screenshots at 390 and 1440 px next to the reference images, and what does not match yet.
```

### 8.5 Prompt 5: demo data for flights and stays
Send when you start the flights and stays slices (C4 and C5).
```
Flights and hotels run in demo mode for now, as AGENTS.md section 3b says. Build FlightProvider and HotelProvider interfaces in packages/db, a demo adapter that reads sample files from packages/db/seed/demo/, and a stub partner adapter that throws "not configured". Select by FLIGHT_PROVIDER and HOTEL_PROVIDER. Show the "Demo data: not real fares or availability" banner and a "Sample" label on every price. Use only invented airline and hotel names. Hotels go in the catalogue tables with is_demo = true. A demo booking takes no payment and ends on a demo confirmation page. Make the production build fail if demo is selected without ALLOW_DEMO_IN_PRODUCTION=true. Add a Playwright test for the demo journey and a unit test that proves swapping the provider needs no UI change. In the report, list every screen showing demo data and the adapter that will replace it.
```

### 8.5b Prompt D: places, ratings and reviews (C13)
Send only after C3 is merged. Attach the legacy destination guide screenshots.
```
Create branch feature/places-reviews from develop. Plan first and wait for my approval. Read AGENTS.md sections 0, 0b, 0c, 3 and 5 completely, and docs/page-specs.md for the destination guide and places pages.

Goal: add attractions, food spots, ratings, reviews, photos and videos to the destination guide. Keep the legacy destination guide layout (Explore, Travel Advice, Essential, Great For, map) and add tabs: Attractions, Food, Photos, Videos, Reviews.

Build:
1. Supabase migration files with RLS: places (type attraction or food_spot, destination, slug, name, name_ml, area, description, description_ml, lat, lng, cuisine, dishes, price_band, editors_pick, source_note, status), place_media (place, kind photo or video, storage path, caption, caption_ml, uploader, rights_confirmed, status), reviews (place, user, rating 1 to 5, body, visited_on, optional booking, status pending, published or rejected; one per user per place), review_reports, and a rating view that counts published reviews only. Only published rows are public. A user edits only their own rows.
2. RLS tests that prove user A cannot edit or read user B's drafts, and that pending rows are not public.
3. Pages: destination guide tabs, place detail page, review form with validation messages, photo and video gallery, "Best food spots" list that ranks by Bayesian average only for places with at least BEST_MIN_REVIEWS (env, default 5) published reviews and otherwise shows "Editor's pick" labels.
4. Admin: places editor with Malayalam fields, media upload with the limits in AGENTS.md 0c.4d, and a moderation queue for reviews and uploads.
5. Every screen has loading, empty ("No reviews yet", no stars), error and success states. Maps use MapLibre.
6. Seed only through the admin or a clearly labelled demo seed file for the seven launch destinations, with no ratings or reviews invented.
7. A Playwright test: sign in, write a review, see it pending, approve it in admin, see the rating appear.
8. No motion except hover and focus.

Report: files changed, command output (typecheck, lint, test, build, RLS tests), side-by-side screenshots at 390 and 1440 px, and what is still TODO(content).
```

### 8.6 Context files prompt (send right after prompt A is merged)

```
Create branch feature/context-docs from develop. Create docs/PROJECT_CONTEXT.md (architecture in one page: apps, packages, database areas, providers, AI service, environments), docs/DEVELOPMENT_STATUS.md (a table of every slice with status merged, in progress or planned, plus honest notes on what is not verified, such as security tests not yet run on a live database), and docs/DECISIONS.md (dated list of decisions: clone the lead's UI, demo data for flights and hotels, white home hero, no card fields, Supabase stack with the lead's stack question open). Base them only on the repository, AGENTS.md and docs. Mark anything you cannot confirm as UNVERIFIED. Change no other file. Run typecheck, lint, test and build. Commit and open a pull request into develop. Report the diff summary and the command output.
```

### 8.7 Prompts for later slices

Use Gemini's slice prompt writer (7.3). The template that every slice prompt follows:

```
Create branch feature/<slice> from develop. Plan first and wait for my approval. Read AGENTS.md sections 0, 0b, 0c, 3, 3b and 5. The attached reference screenshot is the layout target. Match it closely. Replace every third-party name, claim and image as AGENTS.md 0b says. Report with a side-by-side screenshot of each page next to the reference at 1440 px and 390 px, the command output, and what does not match yet.
```

## 9. If something goes wrong

| Problem | What to do |
|---|---|
| Antigravity output looks nothing like the reference | Attach the exact reference image again. Tell it to list differences first, then fix. Do not say "make it look better" |
| Report says "works" without output | Send it back. AGENTS.md section 5 requires evidence. Ask for the command output |
| Antigravity edits the legacy folder | Stop. Revert that change in git. Remind it of AGENTS.md section 1 |
| Antigravity adds a new library | Ask for the one-sentence reason. Refuse if it replaces something from section 2 |
| Antigravity proposes NestJS or MongoDB | Refuse until the lead answers in writing |
| Tests pass but page is broken | Ask for a Playwright test that opens the page and checks the visible elements. Test passing is not proof |
| Prices appear that you did not enter | Find the source. Anything not from the database or labelled Sample is a defect |
| Gemini forgets rules | Start a new chat with 7.1, then the sync prompt |
| Lead changes the plan | Add it to AGENTS.md as a new dated section, give Antigravity the updated file, and ask Gemini to update the slice table |
| You run out of credits | Do the greps yourself, ask Gemini only for reviews, and give Antigravity one small slice at a time |

## 10. Files in the bundle (LETGETGO_HANDOVER_BUNDLE.zip)

| File | Use |
|---|---|
| HANDOVER_KIT.md | This file |
| AGENTS.md | Build rules. Goes into the repo root and to every Gemini chat |
| UI_CLONE_PLAN.md | Clone plan, page map, slices |
| USER_FLOWS.md | Booking journeys and back and forward rules |
| LEAD_SCREENS_ANALYSIS.md | What the six screenshots show and what to replace |
| MASTER_PLAN_NEXT_STEPS.md | Master plan review, places module, message to the lead |
| DOCUMENT_SUMMARIES.md | Summary of every lead document |
| ANTIGRAVITY_PROMPTS.md | Earlier prompts (prompt 3 and 5 are still used) |
| LEAD_REFERENCE_SCREENS.zip | The 8 reference images |
| LANDING_MOCK_desktop.png, LANDING_MOCK_mobile.png | Old mock. The lead's home screenshot wins over it |
| FLOW_map.png, FLOW_transfer_booking.png | Journey diagrams |
