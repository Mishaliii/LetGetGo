-- ==============================================================================
-- LetGetGo Baseline Seed Data
-- Kerala Routes, Vehicle Types, and Fixed Prices
-- ==============================================================================

-- 1. Vehicle Types
INSERT INTO transfer_vehicle_types (id, code, name, description, passenger_capacity, luggage_capacity, sort_order)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'sedan', 'Sedan (Dzire / Etios)', 'Comfortable air-conditioned sedan suitable for small groups.', 3, 3, 1),
  ('22222222-2222-2222-2222-222222222222', 'innova', 'Innova Crysta', 'Spacious multi-utility vehicle with dedicated rear luggage bay.', 6, 5, 2),
  ('33333333-3333-3333-3333-333333333333', 'tempo', 'Tempo Traveller', 'Executive minibus for extended family and collaborative group journeys.', 12, 12, 3)
ON CONFLICT (code) DO NOTHING;

-- 2. Destinations
INSERT INTO destinations (id, slug, name, tagline, description, district, status, published_at)
VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'munnar', 'Munnar', 'Tea-carpeted Western Ghats', 'Highland retreat renowned for misty peaks, tea estates, and cool mountain passes.', 'Idukki', 'published', NOW()),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'alleppey', 'Alleppey (Alappuzha)', 'Venice of the East', 'Labyrinthine palm-fringed backwaters, tranquil canals, and heritage houseboats.', 'Alappuzha', 'published', NOW()),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'wayanad', 'Wayanad', 'Bio-diverse Cloud Forests', 'Forested mountain plateaus, spice groves, and ancient prehistoric rock engravings.', 'Wayanad', 'published', NOW())
ON CONFLICT (slug) DO NOTHING;

-- 3. Published Routes
INSERT INTO transfer_routes (id, slug, origin_name, destination_name, origin_lat, origin_lng, dest_lat, dest_lng, distance_km, typical_duration_minutes, status, published)
VALUES
  ('rrrrrrrr-1111-1111-1111-111111111111', 'cok-to-munnar', 'Cochin International Airport (COK)', 'Munnar Town Center', 10.1518, 76.3930, 10.0889, 77.0595, 130.00, 255, 'published', TRUE),
  ('rrrrrrrr-2222-2222-2222-222222222222', 'cok-to-alleppey', 'Cochin International Airport (COK)', 'Alleppey Finishing Point Jetty', 10.1518, 76.3930, 9.4981, 76.3388, 85.00, 135, 'published', TRUE),
  ('rrrrrrrr-3333-3333-3333-333333333333', 'ccj-to-wayanad', 'Calicut International Airport (CCJ)', 'Kalpetta, Wayanad', 11.1366, 75.9553, 11.6050, 76.0830, 98.00, 180, 'published', TRUE),
  ('rrrrrrrr-4444-4444-4444-444444444444', 'trivandrum-to-varkala-draft', 'Trivandrum Airport (TRV)', 'Varkala Cliff', 8.4821, 76.9200, 8.7379, 76.7163, 45.00, 75, 'draft', FALSE)
ON CONFLICT (slug) DO NOTHING;

-- 4. Transfer Prices (Integer Paise: 100 paise = 1 INR)
INSERT INTO transfer_prices (route_id, vehicle_type_id, base_fare_paise, toll_included, night_surcharge_paise)
VALUES
  -- COK to Munnar: Sedan ₹3,800 (380000 paise), Innova ₹5,200 (520000 paise), Tempo ₹8,500 (850000 paise)
  ('rrrrrrrr-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 380000, TRUE, 40000),
  ('rrrrrrrr-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 520000, TRUE, 50000),
  ('rrrrrrrr-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', 850000, TRUE, 80000),

  -- COK to Alleppey: Sedan ₹2,700, Innova ₹3,900, Tempo ₹6,200
  ('rrrrrrrr-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 270000, TRUE, 30000),
  ('rrrrrrrr-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', 390000, TRUE, 40000),
  ('rrrrrrrr-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333', 620000, TRUE, 60000),

  -- Draft Route Prices (Unpublished - must NOT be readable by anonymous users)
  ('rrrrrrrr-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 180000, TRUE, 20000)
ON CONFLICT (route_id, vehicle_type_id) DO NOTHING;
