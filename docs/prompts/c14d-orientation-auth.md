# Prompt: Slice C14d — Sub-Page Home Links & Friendly 404 Recovery

Create branch `feature/c14d-recovery-polish` from `develop` after C14c is merged. Plan first and wait for approval.
Read AGENTS.md sections 0, 0b, 0c, 3, 5, 6, and 8, and docs/page-specs.md (Sections 3 & 4).

> [!NOTE]
> Slice C14a already verified footer link integrity (zero 404s, unbuilt routes hidden), token contrast compliance, WhatsApp clearance, card heights, and mobile swipe tracks.
> Slice C15 replaces login with email and password plus email verification and adds the primary header account menu and Home link. All auth items (email verification resend, password reset) belong to C15. Google sign-in is paused and becomes slice C16 after C14d.
> Slice C14b covers the mobile navigation drawer, home section surface alternation, and AI search intent budget routing.
> Slice C14c covers flight and transfer result shells and booking validation.
> DO NOT repeat any of those tasks in C14d.

### Scope & Acceptance Criteria (QA-19)
1. **Sub-Page Orientation & Explicit Home Links (`QA-19`):**
   - Audit all sub-pages (`/packages`, `/stays`, `/stays/[hotel]`, `/transfers`, `/transfers/book`, `/flights`, `/flights/[offer]`, `/plan`, `/kerala/[slug]`) and ensure an explicit `Home` link is present in the breadcrumb trail or page header where C15 and C14b did not already cover them, allowing visitors to return to `/` in one tap.
2. **Friendly 404 & Dead-End Recovery (`QA-19`):**
   - Replace `"Destination Not Found"` dead-ends, unknown routes, and empty error pages with a friendly recovery card featuring a direct `Home` button and links to active Kerala destinations (`/kerala`).
3. **Legal Pages Rule:**
   - Do NOT plan or build public legal pages (`/privacy`, `/terms`, `/cancellation`). They wait until the lead supplies text (AGENTS.md §0b.5).

### Verification
- `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build`.
- Playwright tests verifying sub-page Home navigation and friendly 404 recovery page.
- Mobile Lighthouse: Performance $\ge 85$, Accessibility $\ge 95$.
