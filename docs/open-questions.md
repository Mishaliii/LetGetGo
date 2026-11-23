# Open Questions for Lead

| ID | Question / Decision Needed | Recommended Default (until answered) | Status |
|---|---|---|---|
| OQ-1 | Keep Next.js, Supabase (Postgres, RLS, Auth, Storage, Realtime) and FastAPI, or move to NestJS and MongoDB? | Keep Next.js + Supabase + FastAPI (AGENTS.md §2 stays in force; do not introduce NestJS/MongoDB/Flutter). | OPEN |
| OQ-2 | Which master plan stages belong to this phase, and what team size should slice estimates assume? | Scope this phase to LetGetGo web (Stages 0–5) and request per-slice estimates once confirmed. | OPEN |
| OQ-3 | Who writes the first attractions and food spots and provides owned photos and videos for the seven launch destinations? | Enter staff-authored records via admin with a source_note and mark missing media TODO(content). | OPEN |
| OQ-4 | Who moderates reviews and uploaded media? | Operations / Brand Admin role in apps/admin; nothing publishes before approval. | OPEN |
| OQ-5 | Are traveller video uploads allowed in version one? | Editorial photos/videos first, traveller photos second, traveller videos enabled only after moderation tools exist. | OPEN |
| OQ-6 | Trains, Cruise, and Bus: remove them, or keep them as "Coming soon"? | Hide them or mark "Coming soon"; do not build data or flows (AGENTS.md §0b.3). | OPEN |
| OQ-7 | Cars: may we build Cars as fixed-price Transfers (Rental, Hourly, Trip Booking)? | Build Cars as fixed-price Transfers (Rental, Hourly, Trip Booking). | OPEN |
| OQ-8 | What do Post and Alert in the sub-page header do? | Hide them or show "Coming soon" until confirmed; do not route to guessed pages. | OPEN |
| OQ-9 | Who supplies the offer banners for "Check Out Your Offers", and are they active commercial offers? | Use labelled placeholder banners or hide the section when zero active offers exist in the database. | OPEN |
| OQ-10 | Is Flight + Hotel in scope now, or later? | Defer (Coming soon / hidden) until individual flight and stay providers are decided. | OPEN |
| OQ-11 | Which real flight provider/affiliate and stay inventory source (own catalogue vs. partner feed) replace demo mode, and do they use ops confirmation + Razorpay or partner checkout? | Run FLIGHT_PROVIDER=demo and HOTEL_PROVIDER=demo during UI slices; catalogue first for stays. | OPEN |
| OQ-12 | Must the 31 admin and 11 supplier pages match the old UI, does the "ANYWHERE" logo tagline stay, and is currency/language INR / EN only at launch? | Keep apps/admin dense/functional in new tokens (C12 optional), INR only, and use supplied logo asset without third-party art. | OPEN |
| OQ-13 | When should Travel OS (agency SaaS) start, given two lead documents rank it high while the master plan places it at Stage 6? | Keep out of current web build until a written task names Stage 6; confirm timing with lead. | OPEN |
| OQ-14 | The technology group document lists flights later through authorised partners, while the lead requested flights now—confirm demo mode only for this phase? | Run FLIGHT_PROVIDER=demo in this phase per AGENTS.md §3b until real partner integration is approved. | OPEN |
