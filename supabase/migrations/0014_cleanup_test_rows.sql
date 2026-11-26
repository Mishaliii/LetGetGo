-- Migration 0014: Cleanup orphaned test rows from destinations and transfer routes
-- Only removes the 3 test destinations and 1 test route created during earlier test runs.

DELETE FROM destinations
WHERE slug LIKE 'ops-dest-%'
  AND id IN (
    'b0a59ee3-bb55-4933-97d9-f9e9c92250ee',
    'c6e92323-2774-4fd3-a596-a196bd560d48',
    '3d95893c-0b64-4a16-a75e-dd1257f514c7'
  );

DELETE FROM transfer_routes
WHERE slug = 'ops-route-1795589850692'
  AND id = '19c09856-34e8-4a6f-99e5-9b116f80fd79';
