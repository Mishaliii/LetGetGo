# LetGetGo — Product Scope & Brand Boundaries

## 1. What We Are Building
LetGetGo (letgetgo.com) is an editorial, Kerala-first travel platform built for high-trust journeys:
* **AI-Planned Trips:** Curated itineraries using only verified database locations, stays, and transfers.
* **Fixed-Price Verified Transfers:** Upfront, guaranteed-price ground transportation with verified local drivers (e.g., Cochin Airport to Munnar).
* **Trip Space:** Collaborative group travel space for sharing itineraries, votes, and trip details.
* **Enquiry-to-Booking:** High-touch closing via WhatsApp and UPI/Razorpay.

## 2. What We Are NOT
* We are **NOT** a generic flight or hotel OTA. Flights and train options are affiliate-based or deep-linked only.
* We are **NOT** a template-driven SaaS directory with filler badges and fake counts.

## 3. Sister Brand Architecture
LetGetGo is the flagship leisure travel brand among three sister services that share a unified backend (`packages/db`, `packages/config`, `packages/ui`):
1. **LetGetGo:** Authentic Kerala travel, verified transfers, and group trip spaces.
2. **Thrillworth:** Curated adventure, experiential activities, and wilderness itineraries.
3. **LetGetCare:** Medical tourism, wellness retreats, and assisted care journeys in Kerala.

## 4. Core Business & Technical Constraints
* **Monetary Values:** Stored strictly in integer paise in Supabase (1 INR = 100 paise). Displayed in INR.
* **Timestamps:** Persisted in UTC in the database, displayed in Indian Standard Time (`Asia/Kolkata`).
* **Phone Numbers:** E.164 international format.
* **Row-Level Security (RLS):** Enabled on every single database table with strict tenant and user isolation.
* **AI Boundaries:** Suggestions must always be grounded in real database rows; the AI model may never invent prices, routes, or partner availability.
