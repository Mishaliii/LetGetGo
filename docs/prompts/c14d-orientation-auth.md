# Prompt: Slice C14d — Orientation, Friendly Recovery & Auth Copy Alignment

Create branch `feature/c14d-orientation-auth` from `develop` after C14c is merged. Plan first and wait for approval.
Read AGENTS.md sections 0, 0b, 0c, 3, 5, 6, and 8, and docs/page-specs.md (Sections 3 & 4).

> [!NOTE]
> Slice C14a already verified footer link integrity (zero 404s, unbuilt routes hidden), token contrast compliance, WhatsApp clearance, card heights, and mobile swipe tracks. Slice C14c covers flight and transfer result shells. DO NOT repeat those tasks.

### Scope & Acceptance Criteria (QA-10, QA-19)
1. **Sub-Page Orientation & Explicit Home Link (`QA-19`):**
   - Ensure an explicit `Home` link is present in the header and breadcrumb trail across all sub-pages so visitors can return to `/` in one tap.
2. **Friendly 404 & Dead-End Recovery (`QA-19`):**
   - Replace `"Destination Not Found"` dead-ends and dead pills with a friendly recovery card featuring a direct `Home` button and links to active Kerala destinations (`/kerala`).
3. **Auth Header & Copy Alignment (`QA-10`):**
   - Keep `Post`, `Alert`, and `Trips` in the desktop sub-page header per lead screens (note QUESTION FOR LEAD regarding logged-out state).
   - Align OTP/Magic Link wording with the actual Supabase auth flow (`"Send sign-in link"` if sending email magic link, or `"Send 6-digit code"` if sending OTP).
4. **Unconfirmed Email Recovery (`QA-10`):**
   - When Supabase returns `"Email not confirmed"`, display an inline `"Resend confirmation email"` button directly below the error message with cooldown feedback.
5. **Legal Pages Rule:**
   - Do NOT plan or build public legal pages (`/privacy`, `/terms`, `/cancellation`). They wait until the lead supplies text (AGENTS.md §0b.5).

### Verification
- `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build`.
- Playwright tests verifying sub-page Home navigation, 404 recovery page, and auth resend buttons.
- Mobile Lighthouse: Performance $\ge 85$, Accessibility $\ge 95$.
