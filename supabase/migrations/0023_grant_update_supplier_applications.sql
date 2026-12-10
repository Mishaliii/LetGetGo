-- Migration 0023: Grant UPDATE on supplier_applications to authenticated so admin RLS policy can update rows

GRANT UPDATE ON TABLE public.supplier_applications TO authenticated;
