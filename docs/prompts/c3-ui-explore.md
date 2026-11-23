Create branch feature/ui-explore from develop after C2c is merged. Plan first and wait for my approval.
Read AGENTS.md sections 0, 0b, 0c, 3, 5, 6 and 8, docs/page-specs.md, and docs/open-questions.md. C3 comes after C2c.
Reference visuals: legacy/flight-index.html destination guide sections and docs/reference/lead-screens/03-train-results-1.png (category pill row).

Goal: build the Category Pills row and Destination Guide pages (/kerala and /kerala/[slug], with /explore/[place] and /destinations/[slug] redirecting to /kerala/[slug]).

Acceptance conditions:
1. CategoryPills uses labels: Flights (/flights), Trains, Hotels (/stays), Cars (/transfers), Flight + Hotel, Cruise, Destinations (/kerala). Trains, Cruise, and Flight + Hotel are hidden or "Coming soon". Packages, Group Trips, and Plan a trip are not category pills.
2. Destination rows come from a Supabase migration with RLS plus seed rows marked TODO(content). Only published rows are public.
3. Destination guide keeps legacy blocks (Explore, Travel Advice, Essential, Great For, MapLibre GL map). Places tabs (Attractions, Food, Photos, Videos, Reviews) render empty states until C13. Route fares show DB prices or "Ask for a quote".
4. Kerala launch places only; missing photos/copy marked TODO(content) or labelled placeholders. No invented prices, ratings, reviews, or claims; no third-party logos/photos; no motion except hover and focus.
5. Desktop breadcrumb + mobile back arrow, URL-synced state, mobile WhatsApp button with context, and loading, empty, error, and success states. Keep legacy/ untouched; never commit .env* or secrets.
6. Tests U1 to U5: U1 renders /kerala and /kerala/[slug] with published rows; U2 renders TODO(content) empty state when unpublished/empty; U3 handles missing/invalid slug cleanly; U4 preserves URL/tab state across back/navigation; U5 shows mobile WhatsApp CTA with context and zero console errors.
7. Lighthouse mobile Performance >= 85 and Accessibility >= 95.

Run README commands plus pnpm typecheck, pnpm lint, pnpm test, pnpm build, and Playwright tests at 360px, 390px, 768px, and 1440px.
Report: files changed; command output (typecheck, lint, test, build, U1-U5, Lighthouse mobile scores); side-by-side screenshots at 390px and 1440px next to reference; security/RLS results; what is not done.
