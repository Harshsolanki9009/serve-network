-- =============================================================================
-- Serve Network — Client Catalogue, Product Details, Enquiries & WhatsApp Extension
-- Builds incrementally on 0001_initial_schema.sql, 0002, and 0003.
-- =============================================================================

-- 1. Extend products with rich product details, best-seller/popularity sorting,
--    activation/warranty metadata, and external custom links.
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS is_best_seller BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS popularity_score INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS activation_method TEXT,
  ADD COLUMN IF NOT EXISTS activation_instructions TEXT,
  ADD COLUMN IF NOT EXISTS warranty_info TEXT,
  ADD COLUMN IF NOT EXISTS important_notes TEXT,
  ADD COLUMN IF NOT EXISTS external_links JSONB NOT NULL DEFAULT '[]'::jsonb;

DO $$ BEGIN
  ALTER TABLE public.products
    ADD CONSTRAINT chk_products_external_links_array
    CHECK (jsonb_typeof(external_links) = 'array');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS idx_products_bestseller_popularity
  ON public.products (is_published, is_best_seller, popularity_score DESC, sort_order ASC);

-- 2. Extend site_settings with direct WhatsApp Business link, separate Support QR,
--    and configurable homepage banner copy.
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS whatsapp_chat_url TEXT,
  ADD COLUMN IF NOT EXISTS whatsapp_support_qr_url TEXT,
  ADD COLUMN IF NOT EXISTS homepage_banner_title TEXT,
  ADD COLUMN IF NOT EXISTS homepage_banner_subtitle TEXT;

-- 3. Customer enquiries table for Contact / Product enquiry tracking in Admin Dashboard
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT,
  customer_phone TEXT,
  product_name TEXT,
  selected_plan TEXT,
  message TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'contact',
  status TEXT NOT NULL DEFAULT 'new',
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_enquiries_name_nonempty CHECK (char_length(trim(customer_name)) > 0),
  CONSTRAINT chk_enquiries_message_nonempty CHECK (char_length(trim(message)) > 0),
  CONSTRAINT chk_enquiries_status CHECK (status IN ('new', 'in_progress', 'resolved', 'archived'))
);

CREATE INDEX IF NOT EXISTS idx_enquiries_status_created
  ON public.enquiries (status, created_at DESC);

CREATE TRIGGER trg_enquiries_updated_at
  BEFORE UPDATE ON public.enquiries
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

-- Admin can manage all enquiries; public submissions happen via validated server API
-- or controlled anon insert (keeping select/update/delete strictly admin-only).
CREATE POLICY "Public can submit valid enquiries"
  ON public.enquiries FOR INSERT
  WITH CHECK (
    char_length(trim(customer_name)) >= 2
    AND char_length(trim(message)) >= 5
    AND status = 'new'
  );

CREATE POLICY "Admin can manage enquiries"
  ON public.enquiries FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
