# Running & Deploying `apps/admin`

`apps/admin` is the LetGetGo Operations & Content Admin app (staff portal for `admin` and `editor` roles).

## 1. Local Development

1. Install workspace dependencies from the repository root:

```bash
pnpm install
```

2. Ensure `.env.local` exists in `apps/admin/` (copy required variables from root `.env.example`; **never** commit `.env*` files):

| Variable | Visibility | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public (browser + server) | Supabase project URL (`https://<project>.supabase.co` or local URL). |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public (browser + server) | Supabase publishable/anon key for user authentication and SSR session cookies (falls back to `NEXT_PUBLIC_SUPABASE_ANON_KEY` if unset). |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only** (strictly secret) | Used only inside server code (`apps/admin/lib/supabase-admin.ts`, Server Actions, and `/api/media/upload`) after verifying `requireAdminPortalUser()` or `requireFullAdmin()`. Never prefix with `NEXT_PUBLIC_`. |
| `NEXT_PUBLIC_SITE_URL` | Optional public URL | Base URL for redirects if needed. |
| `DATABASE_URL` | Migration CLI only | Required only when running `npx supabase db push` locally against Postgres. |

3. Apply database migrations (including `0015_admin_roles_users_audit.sql` and `0017_c12b_catalogue_media_reviews_audit.sql`):

```bash
npx supabase db push
```

4. Start the admin dev server (runs on port `3001`):

```bash
pnpm --filter @letgetgo/admin dev
```

Open `http://127.0.0.1:3001/login`.

## 2. Creating the First Admin User

Only users with a row in `public.user_roles` having `role = 'admin'` or `role = 'editor'` can access `/admin`. Everyone else is shown a `"No access"` screen.

1. Have the staff member sign up once through Supabase Auth (or create the user in Supabase Dashboard -> **Authentication -> Users**).
2. Run this SQL in Supabase SQL Editor (replace `<STAFF_EMAIL>` with their email):

```sql
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role
FROM auth.users
WHERE lower(email) = lower('<STAFF_EMAIL>')
ON CONFLICT (user_id) DO UPDATE
SET role = EXCLUDED.role;
```

- Use `'admin'` for full administrative access (roles, user disable/enable, content management, and permanent deletes).
- Use `'editor'` for content-only access (destinations, places, photo moderation, and review moderation; no access to Users, roles, or permanent delete actions).

## 3. Deploying as a Second Vercel Project

Deploy `apps/admin` as a **separate** Vercel project from `apps/web` inside the same GitHub repository:

1. In Vercel, click **Add New -> Project** and import the `LetGetGo` repository.
2. Under **Root Directory**, select `apps/admin`.
3. Under **Build & Development Settings** (Turborepo monorepo defaults):
   - **Framework Preset**: Next.js
   - **Install Command**: `pnpm install --frozen-lockfile` (run from repo root automatically when Vercel detects `pnpm-workspace.yaml`)
   - **Build Command**: `pnpm turbo run build --filter=@letgetgo/admin`
   - **Output Directory**: `.next`
4. Add the environment variables in Vercel **Project Settings -> Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (mark Encrypted / Sensitive, available to Server Functions only)
5. Restrict access cleanly: `apps/admin` gates every `/admin` route and API handler via Supabase session cookies and `public.user_roles`.
