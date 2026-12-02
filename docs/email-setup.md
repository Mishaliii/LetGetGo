# Supabase Auth Email Setup (Resend Custom SMTP)

> **Status: Not yet live.** Supabase default transactional emails remain active until custom SMTP (Resend) is configured in the Supabase Dashboard. The templates in `docs/email-templates/` are ready to paste once custom SMTP is connected.

## Prerequisites
1. Verified sending domain in **Resend** (for example `letgetgo.com` with SPF, DKIM, and DMARC records verified).
2. A **Resend API Key** with SMTP send permission.
3. Access to **Supabase Dashboard -> Project Settings / Authentication**.

---

## Step 1: Configure Supabase URL Configuration
In **Supabase Dashboard -> Authentication -> URL Configuration**:
- Set **Site URL** to your canonical production site URL (`NEXT_PUBLIC_SITE_URL`, e.g. `https://let-get-go.vercel.app` or `https://letgetgo.com`).
- Add these **Redirect URLs**:
  - `https://let-get-go.vercel.app/auth/callback`
  - `https://let-get-go.vercel.app/auth/confirmed`
  - `https://let-get-go.vercel.app/reset-password`
  - *(Include matching custom-domain and `http://localhost:3000/**` entries for staging/local development if used.)*

---

## Step 2: Enable Custom SMTP with Resend
In **Supabase Dashboard -> Authentication -> SMTP Settings**:
1. Toggle **Enable Custom SMTP** on.
2. Enter Resend SMTP settings:
   - **Host**: `smtp.resend.com`
   - **Port**: `465` (or `587`)
   - **Username**: `resend`
   - **Password**: `<YOUR_RESEND_API_KEY>`
   - **Sender email**: `no-reply@letgetgo.com` (must match your verified domain in Resend)
   - **Sender name**: `LetGetGo`
3. Save changes and confirm custom SMTP is active.

*(Without Custom SMTP enabled, Supabase locks/throttles default email customization.)*

---

## Step 3: Paste Branded Email Templates
Once Custom SMTP is saved, go to **Supabase Dashboard -> Authentication -> Emails**:

1. **Confirm signup**
   - Subject: `Confirm your LetGetGo email`
   - Copy the contents of `docs/email-templates/confirm-signup.html` into the HTML template editor (and use `docs/email-templates/confirm-signup.txt` if configuring plain text).
   - Verify the action URL uses:
     `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=signup`
   - Save.

2. **Reset password**
   - Subject: `Reset your LetGetGo password`
   - Copy the contents of `docs/email-templates/reset-password.html` into the HTML template editor (and `docs/email-templates/reset-password.txt` for plain text).
   - Verify the action URL uses:
     `{{ .SiteURL }}/reset-password?token_hash={{ .TokenHash }}&type=recovery`
   - Save.

---

## Step 4: Verify End-to-End After Enabling SMTP
1. Sign up with a real test inbox at `/sign-up`, click **Confirm Email**, and confirm it lands on `/auth/confirmed` (`"Email confirmed"` + countdown to `/account` or `/sign-in`).
2. Request a password reset at `/forgot-password`, click **Reset Password**, and confirm it lands on `/reset-password` with `"Set New Password"` and the live password rule checklist.
