# Deploying `apps/admin` as a Standalone Vercel Project

`apps/admin` hosts both the internal Admin Portal (`/admin`) and the Supplier Portal (`/supplier`, `/supplier/login`). It is deployed as its own Vercel project separate from `apps/web`.

## 1. Vercel Project Settings

- **Framework Preset:** Next.js
- **Root Directory:** `apps/admin`
- **Build Command:** `cd ../.. && pnpm turbo run build --filter=@letgetgo/admin`
- **Install Command:** `cd ../.. && pnpm install --frozen-lockfile`
- **Output Directory:** `.next` (default inside `apps/admin`)

## 2. Required Environment Variables

Configure these in **Vercel -> Project Settings -> Environment Variables** for `apps/admin`:

| Variable | Description | Example |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Shared Supabase project URL | `https://your-project.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/publishable key | `sb_publishable_...` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Same publishable key (alias) | `sb_publishable_...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only service role key (used for admin user/supplier creation, password resets, and dashboard counts; never exposed to browser) | `sb_secret_...` |
| `NEXT_PUBLIC_SITE_URL` | Public `apps/web` URL opened by the `"View Website"` top-bar button | `https://let-get-go.vercel.app` |
| `NEXT_PUBLIC_SUPABASE_COOKIE_NAME` | Isolated auth cookie name for `apps/admin` | `sb-letgetgo-admin-auth` |
| `NEXT_PUBLIC_COOKIE_DOMAIN` | Exact admin hostname (omit for preview URLs; set in Production so admin logins do not bleed into the public site) | `admin.letgetgo.com` |

## 3. Cookie Domain Isolation

`apps/admin` passes `getAdminCookieOptions()` into every Supabase browser, SSR, and middleware client:
- Uses its own cookie name (`sb-letgetgo-admin-auth`) distinct from `apps/web` (`sb-<project>-auth-token`).
- When `NEXT_PUBLIC_COOKIE_DOMAIN` is set (e.g. `admin.letgetgo.com`), browsers restrict the cookie strictly to that subdomain.

## 4. Supabase Auth Redirect URLs

In **Supabase Dashboard -> Authentication -> URL Configuration**, add:
- `https://<admin-domain>/login`
- `https://<admin-domain>/supplier/login`
- Preview pattern: `https://*.vercel.app/**`
