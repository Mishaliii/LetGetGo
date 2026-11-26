# Slice Status

| Slice | Branch | Master Plan Stage | Dependency / Notes | Status |
|---|---|---|---|---|
| C1 | feature/ui-foundation | Stage 3 / Shared UI | Legacy tokens, Header, CategoryPills, Footer, primitives, /design | merged to develop |
| C2 | feature/c2-landing-intent-search | Stage 4 / Stage 3 | AI intent router + initial landing integration | merged to develop |
| C2b | feature/c2b-landing-layout | Stage 3 | Superseded by C2c (AGENTS.md §0b.1) | Superseded |
| C2c | feature/c2c-landing-realign | Stage 3 | Landing layout realigned to 01-home reference screenshots | merged to develop |
| C3 | feature/ui-explore | Stage 3 / Stage 2 | Destination guide (/kerala, /kerala/[slug]) + category pills; comes after C2c | merged to develop |
| C13a | feature/places-reviews | Stage 2 / Stage 3 | Migration 0009 & 0010, RLS, DB layer, and live dev tests for places & reviews | merged to develop |
| C13b | feature/places-reviews-ui | Stage 3 | Web UI for places (/kerala/[slug]/places/[place], tabs, review form, report action) | merged to develop |
| C4 | feature/ui-flights | Stage 3 / Stage 5 | Flights flow (FLIGHT_PROVIDER=demo now) | merged to develop |
| C0b | feature/db-rls-tests | Stage 1 / Stage 2 | Supabase dev project link, migrations 0001-0006, live RLS tests & data source tracking | merged to develop |
| C5 | feature/ui-stays | Stage 3 / Stage 5 | Stays flow (/stays, /hotels redirect; HOTEL_PROVIDER=demo now) | merged to develop |
| Hardening | feature/db-hardening | Stage 1 / Stage 2 / Infrastructure | RLS admin write grants (0008), crypto permission restriction (0007), fallback notice in prod, Turbo build env vars, and Supabase config diagnostics | merged to develop |
| C6 | feature/transfers | Stage 5 | Transfers + unified /bookings/[id] + next-step panel; adds FK from reviews.booking_id to bookings | merged to develop |
| C7 | feature/driver-portal | Stage 5 | Driver portal feeding /bookings/[id] | not started |
| C8 | feature/ai-search-planner | Stage 4 | Streaming AI planner (/plan) | ready for review (PR open into develop) |
| C9 | feature/trip-space | Stage 3 / Stage 5 | Shared Group Trip Space (/trip/...) | not started |
| C10 | feature/packages-journal-legal | Stage 3 / Stage 11 | Packages (/packages/[slug]), Journal, Legal (TODO(content)) | not started |
| C11 | feature/motion-layer | Stage 3 | Lively motion layer (prefers-reduced-motion + Lighthouse ≥85/≥95) | not started |
| C12 | feature/admin-ui | Stage 1 / Stage 2 / Stage 11 | Admin/supplier UI alignment (OQ-12 open) | not started |
| Prompt A | feature/agents-update-2 | Docs / Governance | Commit d250434 (AGENTS.md, docs/AGENTS.md, reference screens, master-plan.pdf, docs/open-questions.md, docs/slice-log.md, docs/legacy-migration.md) | on a branch not merged |
| Prompt 2 | feature/docs-flows | Docs / Routing | USER_FLOWS.md + /stays route & /hotels redirect | merged to develop |
| Context docs | feature/context-docs | Docs / Governance | PROJECT_CONTEXT.md, DEVELOPMENT_STATUS.md, DECISIONS.md | not started |
