-- ==============================================================================
-- 0005_destinations_launch_catalog.sql
-- LetGetGo Migration: Destination RLS Verification & Kerala Launch Catalogue
-- Covers: Kochi & Fort Kochi, Munnar, Alappuzha, Wayanad, Varkala, Kumarakom, Kovalam
-- ==============================================================================

-- 1. Ensure RLS is active on destinations
ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;

-- 2. Strictly enforce: ONLY published rows are public; draft/pending are admin/ops only
DROP POLICY IF EXISTS destinations_read ON public.destinations;
CREATE POLICY destinations_read ON public.destinations
  FOR SELECT USING (
    status = 'published'
    OR private.is_admin(auth.uid())
  );

-- 3. Upsert Launch Destinations (Kerala Pilot Catalogue per AGENTS.md §0c.4f)
-- Source notes marked TODO(content) for editorial fact-checking
INSERT INTO public.destinations (
  id,
  slug,
  name,
  tagline,
  description,
  district,
  hero_image_url,
  status,
  published_at
)
VALUES
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'kochi',
    'Kochi & Fort Kochi',
    'Historic spice trading port, Chinese fishing nets & colonial architecture',
    'Kerala''s principal coastal harbour city where Ernakulam''s commercial water-ferry network meets the colonial lanes, heritage synagogues, and cantilevered fishing nets of Fort Kochi. TODO(content): Verify regional opening times.',
    'Ernakulam',
    '/images/destinations/kochi.jpg',
    'published',
    NOW()
  ),
  (
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    'munnar',
    'Munnar',
    'High-altitude tea estates, misty mountain ridges & Anamudi foothills',
    'Sprawling hill station perched at 1,600 metres above sea level in the Western Ghats. Characterized by contoured tea plantations, cloud-forested sholas, and Nilgiri tahr habitats in Eravikulam National Park. TODO(content): Verify seasonal monsoon road alerts.',
    'Idukki',
    '/images/destinations/munnar.jpg',
    'published',
    NOW()
  ),
  (
    'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
    'alappuzha',
    'Alappuzha',
    'Vembanad backwaters, tranquil labyrinthine canals & traditional kettuvallam',
    'Heart of Kerala''s navigable backwater network. Intersected by canals, lagoons, and paddy fields cultivated below sea level in Kuttanad. Famed for traditional wooden houseboats and historic water races. TODO(content): Verify ferry boat jetty timings.',
    'Alappuzha',
    '/images/destinations/alappuzha.jpg',
    'published',
    NOW()
  ),
  (
    'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
    'wayanad',
    'Wayanad',
    'Forested highland plateaus, spice plantations & prehistoric rock shelters',
    'Bio-rich highland district bordering Karnataka and Tamil Nadu with spice-scented forests, Edakkal cave etchings, and Chembra Peak. Verified pilot destination. TODO(content): Editorial review of forest reserve access.',
    'Wayanad',
    '/images/destinations/wayanad.jpg',
    'published',
    NOW()
  ),
  (
    'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
    'varkala',
    'Varkala',
    'Red laterite sea cliffs, natural mineral springs & quiet sandy shores',
    'Coastal cliffside destination overlooking the Arabian Sea, featuring geological red laterite formations, mineral water springs, and Papanasam beach. Verified pilot destination. TODO(content): Verify local coastal advisories.',
    'Thiruvananthapuram',
    '/images/destinations/varkala.jpg',
    'published',
    NOW()
  ),
  (
    'ffffffff-ffff-4fff-8fff-ffffffffffff',
    'kumarakom',
    'Kumarakom',
    'Lakeside bird sanctuary, backwater lagoons & mangrove waterways',
    'Tranquil archipelago on the eastern banks of Vembanad Lake, renowned for migratory bird populations, lotus lagoons, and traditional country canoe trails. Verified pilot destination. TODO(content): Verify migratory season dates.',
    'Kottayam',
    '/images/destinations/kumarakom.jpg',
    'published',
    NOW()
  ),
  (
    '11111111-1111-4111-8111-111111111111',
    'kovalam',
    'Kovalam',
    'Crescent beaches, striped rocky lighthouse & calm surf waters',
    'Historic coastal resort town centered around Lighthouse Beach, Hawah Beach, and Samudra Beach with coastal promenades and rocky headlands. Verified pilot destination. TODO(content): Add verified lifeguard station details.',
    'Thiruvananthapuram',
    '/images/destinations/kovalam.jpg',
    'published',
    NOW()
  ),
  -- 4. Seed an explicit unpublished draft destination to test RLS public read isolation
  (
    '22222222-2222-4222-8222-222222222222',
    'marari-draft',
    'Marari (Editorial Draft)',
    'Quiet fishing hamlets & coastal coconut groves under curation',
    'Draft destination record not yet reviewed by ops. Must be inaccessible to anon/public queries. TODO(content)',
    'Alappuzha',
    NULL,
    'draft',
    NULL
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  district = EXCLUDED.district,
  hero_image_url = EXCLUDED.hero_image_url,
  status = EXCLUDED.status,
  published_at = EXCLUDED.published_at;
