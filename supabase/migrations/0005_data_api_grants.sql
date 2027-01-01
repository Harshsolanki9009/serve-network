-- =============================================================================
-- Serve Network — Data API Least-Privilege Schema, Table & Sequence Grants
-- Builds incrementally on 0001–0004 without disabling RLS or weakening policies.
-- =============================================================================

-- 1. Allow Supabase API roles to resolve objects in the public schema
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- 2. Reset default table privileges on public tables (removes TRUNCATE/TRIGGER/REFERENCES)
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;

-- 3. Public / anon role: strictly matches public RLS policies
--    - SELECT only on active/published catalog and storefront settings tables
--    - INSERT only on public enquiry submissions (no read/update/delete)
GRANT SELECT ON TABLE
  public.categories,
  public.products,
  public.plans,
  public.offers,
  public.site_settings
TO anon;

GRANT INSERT ON TABLE public.enquiries TO anon;

-- 4. Authenticated role: limited to DML required by existing RLS policies
--    - profiles: users may only read own profile (or admin) and update non-role fields
GRANT SELECT, UPDATE ON TABLE public.profiles TO authenticated;

--    - catalog, orders, order_items, payment_submissions, site_settings, enquiries:
--      gated row-by-row by customer ownership (auth.uid()) and public.is_admin()
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.categories,
  public.products,
  public.plans,
  public.offers,
  public.orders,
  public.order_items,
  public.payment_submissions,
  public.site_settings,
  public.enquiries
TO authenticated;

-- 5. Service role: full server-side access for atomic RPCs & backend handlers
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;

-- 6. Sequence privileges for authenticated/server workflows and future migrations
GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT ALL PRIVILEGES ON TABLES TO service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO service_role;
