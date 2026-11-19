# AGENTS.md — LetGetGo build rules

Read this file completely before every task. These rules override your defaults.
If a task conflicts with a rule here, stop and say so instead of working around it.

## 1. What we are building
LetGetGo (letgetgo.com) is a Kerala-first travel platform: AI-planned trips, fixed-price verified
transfers, a shared Trip Space for groups, and enquiry-to-booking via WhatsApp/UPI.
It is NOT a flight/hotel OTA. Flights and trains are affiliate or deep-link only.
It is one of three sister brands (LetGetGo, Thrillworth, LetGetCare) that will share one backend,
so keep shared code in `packages/` and brand-specific code in `apps/`.

The folder `legacy/` is an old static HTML prototype and the base we are migrating from. We build on its
structure, not its code. You MAY mirror its page list, section order, filter lists, form fields and admin table columns
(see `docs/legacy-migration.md` for the page-by-page mapping). You must NOT copy its code, CSS, jQuery, text,
or any image or logo that `docs/legacy-audit.md` does not mark as company-owned. NEVER edit or delete it.
Migrate one legacy page at a time into `apps/`, then mark it migrated in `docs/legacy-migration.md`.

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

## 3. Design rules (this is what stops it looking AI-made)
Brand feel: warm, editorial, Kerala. Like a well-designed travel magazine, not a SaaS landing page.

Tokens live in `packages/ui/tokens.css`. Never hard-code colours, radii or font sizes in components.
- Paper `#F6F1E7`, Ink `#14110F`, Monsoon green `#0F3D2E`, Laterite red `#B8371F` (derived from the logo red, darkened so paper text on it passes AA contrast),
  Mist `#E4DED2`, Brass accent `#B98A3E` (rare). Dark mode: later, not now.
- Display font: a characterful serif (Fraunces or Instrument Serif). Body: Inter or Geist.
  Malayalam: Noto Sans Malayalam. Max two families on a page. Fluid type with `clamp()`.
- Layout: 12-col grid, generous whitespace, deliberate asymmetry, oversized type, full-bleed photography.
  Vary section layouts; no two consecutive sections may use the same structure.

Space (premium means room to breathe; the lead asked for this explicitly):
- One idea per screen. Max one headline, one short paragraph (about 40 words) and one action in any viewport.
- Section padding: `clamp(96px, 14vh, 200px)` top and bottom on desktop, `clamp(64px, 10vh, 120px)` on phone.
- Body text column max 60 characters wide. Leave at least 25% of the width empty on text-led sections.
- Do not fill a gap with another card, badge or stat. If a section feels empty, make the type bigger or the photo larger.
- Every feature in the product documents must exist in the product, but each lives on its own page or its own screen,
  never crammed into one. The home page links to features; it does not explain all of them.
- Hero pattern (inspired by destination-carousel heroes): full-bleed photo, one oversized headline, one fixed-price line,
  and at most 3 destination cards the user can pick between (the one allowed card grid on the page). Picking a card
  crossfades the photo and swaps the headline and the "from" price (price read from the database).

Hard bans (reject your own output if it contains any):
- Purple/blue-to-pink gradients, glow blobs, glassmorphism cards, neon.
- Emoji used as icons or bullets. Use one consistent line-icon set (Lucide) sparingly, or no icon.
- The default "3 equal cards with icon + title + paragraph" row. Max one per page and only when content demands.
- Centred hero with a pill badge, two buttons and a gradient headline.
- Lorem ipsum, "Revolutionize", "Seamless", "Unlock", "Elevate", "Empower", "Your journey begins".
- Stock-looking filler, AI-generated people, fake logos, fake testimonials, fake review counts, fake prices.
- Uniform 8px-rounded cards with a shadow on everything. Choose radius per component type on purpose.
- Third-party brand assets (OYO, eDreams, Booking, Tripadvisor, airline logos). Never.

Boxes (the most common AI tell, so be strict):
- Do not put content in many small bordered or shadowed boxes. No bento grids. No stat-tile rows. No feature-card grids.
- Maximum one card grid per page. At most three distinct bordered containers visible in any single viewport.
- Build structure with whitespace, large type, hairline rules (1px lines), full-width editorial rows, numbered lists,
  tables, and big images. A "row" with a title on the left and detail on the right beats a box.
- Cards are allowed only for things the user picks between (a route, a vehicle, a plan), and then at most 3 per view.

Conversion rules (this product must sell, so every page needs a clear next step):
- Show the real price or "from" price in the first screen of any transfer or package. No hidden fees; show the total.
- One primary action per screen. A persistent WhatsApp button on mobile with the page context pre-filled.
- Trust signals must be real and specific (driver name and years driving, vehicle type, what is included). Never filler badges.
- Every booking step shows cancellation and refund terms in plain words, and the form never asks for more than it needs.

Copy: write like a local friend who knows Kerala. Short, specific, concrete ("Cochin Airport to Munnar, 4h 10m, ₹X fixed").
Use real place names. Use placeholders only where marked `TODO(content)` and list them in the PR.

## 4. Motion rules
- Every page gets one signature interaction (see `docs/page-specs.md`); everything else is restrained.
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
- Migrations only via Supabase migration files; never edit the database by hand.
- Small, composable components; one responsibility each. No file over ~300 lines.
- No dead code, no commented-out code, no `console.log` left behind.
- Server Components by default; `"use client"` only when needed.

## 7. AI feature rules (apply to everything in `services/ai`)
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
