# Prompt: Slice C14b — Navigation & Section Separation Structure

Create branch `feature/c14b-navigation-structure` from `develop` after the docs PR is merged. Plan first and wait for approval.
Read AGENTS.md sections 0, 0b, 0c, 3, 5, 6, and 8, and docs/page-specs.md (Sections 3 & 4).

> [!NOTE]
> Slice C14a already completed content cards, mobile card swipe tracks, URL chip replaceState/scroll restoration, package seed consolidation in `packages/db/src/seed/demo/`, empty chip states, hero accessible names, token classes, and footer integrity. DO NOT repeat those tasks.

### Reference Visuals
- `docs/reference/lead-screens/01-home-1.png`, `01-home-2.png`, `01-home-3.png`
- `docs/reference/lead-screens/02-package-detail-1.png`
- `docs/reference/lead-screens/03-train-results-1.png`

### Scope & Acceptance Criteria (QA-06, QA-12, QA-13, QA-14)
1. **Persistent Top Header (`QA-13`):**
   - Render a persistent header (`h-16` desktop, `h-14` mobile) across all routes with the LetGetGo logo linking to `/`.
   - Desktop sub-page header: Keep `Post`, `Alert`, and `Trips` as shown in the lead's reference screens (`02-package-detail-1.png`, `03-train-results-1.png`).
2. **Mobile Navigation Drawer (`QA-13`):**
   - Display a visible hamburger toggle button (`aria-label="Open menu"`, minimum `44px × 44px` tap target) on mobile (`< 768px`).
   - Drawer lists the exact 9 links in order:
     1. `Home` (`/`)
     2. `Flights` (`/flights`)
     3. `Stays` (`/stays`)
     4. `Transfers` (`/transfers`)
     5. `Packages` (`/packages`)
     6. `Destinations` (`/kerala`)
     7. `Plan a trip` (`/plan`)
     8. `Trips` (`/trip` or `/bookings`)
     9. `Login` (`/login`, or `My Profile` when signed in)
   - Every sub-page provides an explicit `Home` link in the header and breadcrumb.
3. **Home Section Separation (`QA-14`):**
   - Adjacent home sections MUST alternate surface tokens (`bg-white` and `bg-ground`), separated by a `border-t border-line` divider and vertical spacing (`py-10` mobile, `py-14` desktop). White-on-white stacking with hairline-only separation is prohibited.
4. **Above-the-Fold Subtitle (`QA-12`):**
   - Render a 1-line subtitle under the hero heading stating what LetGetGo is for (marked `TODO(content): value proposition`).
5. **AI Search Intent Routing (`QA-06`):**
   - Enhance client-side intent fallback parser to extract destination, duration, and budget (e.g. `"trip to munnar under 15000"`) and redirect to `/plan?destination=munnar&budget=15000` with pre-filled inputs.

### Verification
- `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build`.
- Playwright tests verifying hamburger drawer, 9 nav links, section surface alternation, and AI intent budget routing.
- Mobile Lighthouse: Performance $\ge 85$, Accessibility $\ge 95$.
