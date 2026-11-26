-- ==============================================================================
-- 0013_fix_trip_owner_role.sql
-- LetGetGo Migration: Align trigger_auto_add_trip_owner_as_member with
-- trip_member_role enum ('owner', 'editor', 'viewer')
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.trigger_auto_add_trip_owner_as_member()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.trip_members (trip_id, user_id, role)
  VALUES (NEW.id, NEW.owner_id, 'owner')
  ON CONFLICT (trip_id, user_id) DO UPDATE SET role = 'owner';
  RETURN NEW;
END;
$$;
