# Admin Subdomain Architecture (Later Fix)

## Why a Separate Subdomain Helps
Serving the admin and supplier portals from `https://admin.<domain>` instead of `<domain>/admin` isolates browser password manager origins (`admin.<domain>` vs `<domain>`), so a customer's saved traveller credentials on `<domain>` are never offered on the admin login form.

## How to Wire It in the Same Vercel Project
1. Add `admin.<domain>` as an additional domain on the existing `apps/web` Vercel project.
2. In `apps/web/middleware.ts`, inspect `request.headers.get("host")`:
   - When `host` starts with `admin.` and `pathname === "/"`, rewrite to `/admin`.
   - When `host` starts with `admin.` and `pathname === "/login"`, rewrite to `/admin/login`.
   - When `host` is the public domain and `pathname.startsWith("/admin")`, optionally redirect to `https://admin.<domain>${pathname}`.
3. Keep `NEXT_PUBLIC_SITE_URL` pointing to `https://<domain>` for `"View Website"` links and Supabase Auth redirect allow-lists (`https://<domain>/auth/callback`, `https://admin.<domain>/auth/callback`).
