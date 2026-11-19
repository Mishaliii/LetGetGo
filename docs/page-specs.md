# LetGetGo — Page Specifications & Design Language

## 1. Editorial Aesthetic
* **Vibe:** Warm, editorial, Kerala. Like an exquisite travel publication or magazine, not an AI-generated SaaS portal.
* **Palette:**
  * **Paper:** `#F6F1E7` (warm textured background)
  * **Ink:** `#14110F` (primary text)
  * **Monsoon Green:** `#0F3D2E` (deep lush foliage accent)
  * **Laterite Red:** `#B8371F` (rich earthen red, AA contrast compliant)
  * **Mist:** `#E4DED2` (subtle dividers and borders)
  * **Brass:** `#B98A3E` (rare metallic highlight)
* **Typography:**
  * Display: Fraunces or Instrument Serif.
  * Body: Inter or Geist.
  * Malayalam: Noto Sans Malayalam.
  * Column limit: Maximum 60 characters wide for body prose.

## 2. Spatial Hierarchy & "Room to Breathe"
* **One Idea Per Viewport:** Maximum one headline, one concise paragraph (~40 words), and one explicit action.
* **Section Padding:**
  * Desktop: `clamp(96px, 14vh, 200px)` top and bottom.
  * Mobile: `clamp(64px, 10vh, 120px)` top and bottom.
* **No Clutter / Boxes:**
  * Maximum one card grid per page, and only for user choices (max 3 cards per view).
  * No bento grids, no stat-tile rows, no floating glow blobs.
  * Structure built with generous whitespace, hairline 1px rules, oversized typography, and editorial rows.

## 3. Motion Principles
* **Signature Interaction:** Exactly one memorable interaction per page (e.g. hero destination crossfade or route elevation path).
* **Easing:** Custom cubic-bezier (`cubic-bezier(0.22, 1, 0.36, 1)`), duration 200–700ms.
* **Scroll Settling:** `scroll-snap-type: y proximity` on desktop mouse viewports. Disabled on touch and reduced motion.
* **Reduced Motion:** Every motion effect must provide an instant, calm fallback when `prefers-reduced-motion` is detected.
