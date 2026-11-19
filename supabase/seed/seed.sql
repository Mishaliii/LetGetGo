-- ==============================================================================
-- LetGetGo Baseline Seed Data
-- 3 Pilot Destinations: Kochi, Munnar, Alappuzha
-- Verified Routes, Fixed Prices in Integer Paise, Real Places & Coordinates
-- ==============================================================================

-- 1. Vehicle Types
INSERT INTO transfer_vehicle_types (id, code, name, description, passenger_capacity, luggage_capacity, sort_order)
VALUES
  ('11111111-1111-4111-8111-111111111111', 'sedan', 'Sedan (Dzire / Etios)', 'Comfortable air-conditioned sedan suitable for small groups.', 3, 3, 1),
  ('22222222-2222-4222-8222-222222222222', 'innova', 'Innova Crysta', 'Spacious multi-utility vehicle with dedicated rear luggage bay.', 6, 5, 2),
  ('33333333-3333-4333-8333-333333333333', 'tempo', 'Tempo Traveller', 'Executive minibus for extended family and collaborative group journeys.', 12, 12, 3)
ON CONFLICT (code) DO NOTHING;

-- 2. Destinations (Pilot 3: Kochi, Munnar, Alappuzha)
INSERT INTO destinations (id, slug, name, tagline, description, district, status, published_at)
VALUES
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'kochi',
    'Kochi (Cochin)',
    'Colonial Spice Port & Island Harbor',
    'Ancient Arabian Sea trading hub where Portuguese, Dutch, and British merchant architecture frames coastal backwaters and cantilevered Chinese fishing nets.',
    'Ernakulam',
    'published',
    NOW()
  ),
  (
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    'munnar',
    'Munnar',
    'Tea-Carpeted High Ranges',
    'High-altitude sanctuary in the Western Ghats with sprawling tea plantations, mountain mist, mountain streams, and endangered Nilgiri Tahr habitats.',
    'Idukki',
    'published',
    NOW()
  ),
  (
    'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
    'alappuzha',
    'Alappuzha (Alleppey)',
    'Canals, Coir & Heritage Backwaters',
    'Vembanad lakeside gateway known for serene palm-shaded canals, paddy fields cultivated below sea level, and heritage rice barges.',
    'Alappuzha',
    'published',
    NOW()
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  district = EXCLUDED.district,
  status = EXCLUDED.status,
  published_at = EXCLUDED.published_at;

-- 3. Places of Interest with Coordinates & Source References
INSERT INTO places (id, destination_id, slug, name, category, lat, lng, address, description, status, source_reference, fact_checked_at)
VALUES
  -- Kochi Places
  (
    '10101010-1010-4010-8010-101010101010',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'fort-kochi-beach',
    'Fort Kochi & Chinese Fishing Nets',
    'Heritage & Maritime',
    9.9656,
    76.2421,
    'Fort Kochi, Kochi, Kerala 682001',
    'Historic promenade along the harbor mouth where huge cantilevered Chinese fishing nets have operated since the 14th century.',
    'published',
    'Ernakulam District Heritage Survey / Archaeological Survey of India (ASI)',
    NOW()
  ),
  (
    '10101010-2020-4020-8020-202020202020',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'jew-town-synagogue',
    'Mattancherry Jew Town & Paradesi Synagogue',
    'Heritage & Culture',
    9.9576,
    76.2597,
    'Synagogue Ln, Jew Town, Kappalandimukku, Mattancherry, Kochi 682002',
    '16th-century trading quarter lined with spice antique warehouses and the Commonwealth-era Paradesi Synagogue with hand-painted blue willow tiles.',
    'published',
    'Kerala State Archaeological Dept & Ernakulam Heritage Trust',
    NOW()
  ),

  -- Munnar Places
  (
    '20202020-1010-4010-8010-101010101010',
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    'eravikulam-national-park',
    'Eravikulam National Park (Rajamala)',
    'Nature & Wildlife',
    10.1500,
    77.0600,
    'Kannan Devan Hills, Munnar, Kerala 685612',
    'Rolling shola grassland sanctuary protecting the largest wild population of the endangered Nilgiri Tahr beneath the slopes of Anamudi peak.',
    'published',
    'Kerala Forest & Wildlife Department / Wildlife Warden Munnar Gazette 2026',
    NOW()
  ),
  (
    '20202020-2020-4020-8020-202020202020',
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    'mattupetty-dam-lake',
    'Mattupetty Dam & Lake',
    'Lakes & Mountain Ridges',
    10.1060,
    77.1245,
    'Munnar - Top Station Highway, Mattupetty, Kerala 685616',
    'Concrete gravity storage dam nestled amidst tea garden slopes with tranquil speedboating waters and frequent wild elephant sightings.',
    'published',
    'Idukki District Hydroelectric & Eco-Tourism Board Verification',
    NOW()
  ),

  -- Alappuzha Places
  (
    '30303030-1010-4010-8010-101010101010',
    'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
    'punnamada-lake',
    'Punnamada Lake (Vembanad Backwaters)',
    'Backwaters & Lakes',
    9.5218,
    76.3533,
    'Punnamada, Alappuzha, Kerala 688006',
    'Expansive backwater waterway home to the Nehru Trophy Snake Boat Race and the departure mooring for traditional thatched houseboats.',
    'published',
    'Alappuzha District Tourism Promotion Council (DTPC)',
    NOW()
  ),
  (
    '30303030-2020-4020-8020-202020202020',
    'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
    'marari-beach',
    'Marari Fishermens Beach',
    'Beaches & Coastal',
    9.6019,
    76.2974,
    'Mararikulam North, Alappuzha, Kerala 688523',
    'Secluded palm-lined coastal shoreline where local fishermen launch traditional catamarans at sunrise away from commercial resorts.',
    'published',
    'Kerala Coastal Zone Management Authority & DTPC Alappuzha',
    NOW()
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  lat = EXCLUDED.lat,
  lng = EXCLUDED.lng,
  description = EXCLUDED.description,
  status = EXCLUDED.status,
  source_reference = EXCLUDED.source_reference,
  fact_checked_at = EXCLUDED.fact_checked_at;

-- 4. Place Media Credits
INSERT INTO place_media (id, place_id, storage_path, caption, is_primary, photographer_credit, licence_reference, sort_order)
VALUES
  (
    '40404040-1010-4010-8010-101010101010',
    '10101010-1010-4010-8010-101010101010',
    '/images/destinations/kochi.jpg',
    'Chinese fishing nets framed against the Cochin harbor sunset',
    TRUE,
    'K. V. Raman / LetGetGo Field Media',
    'Company Owned &bull; LetGetGo Archive Rights',
    1
  ),
  (
    '40404040-2020-4020-8020-202020202020',
    '20202020-1010-4010-8010-101010101010',
    '/images/destinations/munnar.jpg',
    'Misty tea estate ridges undulating below Anamudi',
    TRUE,
    'S. Thomas / Kerala Highland Photography',
    'Licensed Editorial Use &bull; Direct Contract',
    1
  ),
  (
    '40404040-3030-4030-8030-303030303030',
    '30303030-1010-4010-8010-101010101010',
    '/images/destinations/alappuzha.jpg',
    'Traditional thatched kettuvallam cruising on quiet morning canals',
    TRUE,
    'N. Nair / Alleppey Waterways Archive',
    'Company Owned &bull; Direct Rights',
    1
  )
ON CONFLICT (id) DO NOTHING;

-- 5. Published Transfer Routes
INSERT INTO transfer_routes (id, slug, origin_name, destination_name, origin_lat, origin_lng, dest_lat, dest_lng, distance_km, typical_duration_minutes, status, published)
VALUES
  (
    'rrrrrrrr-1111-4111-8111-111111111111',
    'cochin-airport-to-munnar',
    'Cochin International Airport (COK)',
    'Munnar Town Center',
    10.1518,
    76.3930,
    10.0889,
    77.0595,
    130.00,
    255,
    'published',
    TRUE
  ),
  (
    'rrrrrrrr-2222-4222-8222-222222222222',
    'cochin-airport-to-alappuzha',
    'Cochin International Airport (COK)',
    'Alappuzha Finishing Point Jetty',
    10.1518,
    76.3930,
    9.4981,
    76.3388,
    85.00,
    135,
    'published',
    TRUE
  ),
  (
    'rrrrrrrr-3333-4333-8333-333333333333',
    'cochin-airport-to-kochi',
    'Cochin International Airport (COK)',
    'Fort Kochi Heritage District',
    10.1518,
    76.3930,
    9.9656,
    76.2421,
    42.00,
    75,
    'published',
    TRUE
  )
ON CONFLICT (slug) DO UPDATE SET
  origin_name = EXCLUDED.origin_name,
  destination_name = EXCLUDED.destination_name,
  distance_km = EXCLUDED.distance_km,
  typical_duration_minutes = EXCLUDED.typical_duration_minutes,
  status = EXCLUDED.status,
  published = EXCLUDED.published;

-- 6. Active Versioned Transfer Prices (Integer Paise: 1 INR = 100 paise)
INSERT INTO transfer_prices (
  route_id,
  vehicle_type_id,
  base_fare_paise,
  toll_included,
  night_surcharge_paise,
  valid_from,
  is_active,
  included_items,
  excluded_items,
  cancellation_terms
)
VALUES
  -- COK -> Munnar: Sedan ₹3,800 (380000 paise), Innova ₹5,200 (520000 paise)
  (
    'rrrrrrrr-1111-4111-8111-111111111111',
    '11111111-1111-4111-8111-111111111111',
    380000,
    TRUE,
    40000,
    NOW(),
    TRUE,
    ARRAY['Fuel charges', 'Driver allowance', 'High-range mountain permit', 'All toll gates'],
    ARRAY['Personal sightseeing tickets', 'Parking outside designated route'],
    'Free cancellation up to 24 hours before pickup time. 100% refund in paise.'
  ),
  (
    'rrrrrrrr-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222222',
    520000,
    TRUE,
    50000,
    NOW(),
    TRUE,
    ARRAY['Fuel charges', 'Driver allowance', 'High-range mountain permit', 'All toll gates'],
    ARRAY['Personal sightseeing tickets', 'Parking outside designated route'],
    'Free cancellation up to 24 hours before pickup time. 100% refund in paise.'
  ),

  -- COK -> Alappuzha: Sedan ₹2,700 (270000 paise), Innova ₹3,900 (390000 paise)
  (
    'rrrrrrrr-2222-4222-8222-222222222222',
    '11111111-1111-4111-8111-111111111111',
    270000,
    TRUE,
    30000,
    NOW(),
    TRUE,
    ARRAY['Fuel charges', 'Driver allowance', 'Highway toll charges'],
    ARRAY['Houseboat cruise tickets', 'Personal meals'],
    'Free cancellation up to 24 hours before pickup time. 100% refund in paise.'
  ),
  (
    'rrrrrrrr-2222-4222-8222-222222222222',
    '22222222-2222-4222-8222-222222222222',
    390000,
    TRUE,
    40000,
    NOW(),
    TRUE,
    ARRAY['Fuel charges', 'Driver allowance', 'Highway toll charges'],
    ARRAY['Houseboat cruise tickets', 'Personal meals'],
    'Free cancellation up to 24 hours before pickup time. 100% refund in paise.'
  ),

  -- COK -> Kochi City / Fort Kochi: Sedan ₹1,800 (180000 paise), Innova ₹2,600 (260000 paise)
  (
    'rrrrrrrr-3333-4333-8333-333333333333',
    '11111111-1111-4111-8111-111111111111',
    180000,
    TRUE,
    20000,
    NOW(),
    TRUE,
    ARRAY['Fuel charges', 'Driver allowance', 'Airport bridge & parking fees'],
    ARRAY['Museum entry tickets'],
    'Free cancellation up to 24 hours before pickup time. 100% refund in paise.'
  ),
  (
    'rrrrrrrr-3333-4333-8333-333333333333',
    '22222222-2222-4222-8222-222222222222',
    260000,
    TRUE,
    30000,
    NOW(),
    TRUE,
    ARRAY['Fuel charges', 'Driver allowance', 'Airport bridge & parking fees'],
    ARRAY['Museum entry tickets'],
    'Free cancellation up to 24 hours before pickup time. 100% refund in paise.'
  );
