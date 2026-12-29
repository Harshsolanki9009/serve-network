-- =============================================================================
-- Serve Network — Phase 3 Supabase Backend, Auth, Atomic Checkout & Storage RLS
-- Builds directly on 0001_initial_schema.sql without duplicating tables.
-- =============================================================================

-- 1. Align Phase 3 order_status and payment_verification_status enums
ALTER TYPE public.order_status ADD VALUE IF NOT EXISTS 'payment_verified';
ALTER TYPE public.order_status ADD VALUE IF NOT EXISTS 'processing';
ALTER TYPE public.order_status ADD VALUE IF NOT EXISTS 'completed';

ALTER TYPE public.payment_verification_status ADD VALUE IF NOT EXISTS 'submitted';

-- 2. Trusted order access token hash (no reliance on editable email alone)
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS access_token_hash TEXT;

CREATE INDEX IF NOT EXISTS idx_orders_access_token_hash
  ON public.orders (access_token_hash)
  WHERE access_token_hash IS NOT NULL;

-- Update duplicate UTR protection to cover 'submitted' status as well
DROP INDEX IF EXISTS public.idx_payment_submissions_unique_ref;
CREATE UNIQUE INDEX idx_payment_submissions_unique_ref
  ON public.payment_submissions (lower(upi_reference))
  WHERE verification_status IN ('pending', 'submitted', 'verified');

-- 3. Auto-create customer profile on auth.users signup (never auto-promotes to admin)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    NULLIF(trim(COALESCE(NEW.raw_user_meta_data ->> 'full_name', '')), ''),
    'customer'
  )
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 4. Seed singleton site_settings row with null/unconfigured defaults (no fake secrets)
INSERT INTO public.site_settings (
  singleton_key,
  community_title,
  announcement_enabled
)
VALUES (
  TRUE,
  'Serve Network Community',
  FALSE
)
ON CONFLICT (singleton_key) DO NOTHING;

-- 5. Atomic order creation RPC (server-derived prices & immutable snapshots)
CREATE OR REPLACE FUNCTION public.create_order_atomic(
  p_order_number TEXT,
  p_user_id UUID,
  p_customer_name TEXT,
  p_customer_email TEXT,
  p_customer_phone TEXT,
  p_customer_note TEXT,
  p_access_token_hash TEXT,
  p_items JSONB
)
RETURNS TABLE (
  order_id UUID,
  order_number TEXT,
  currency TEXT,
  subtotal_amount NUMERIC(10, 2),
  total_amount NUMERIC(10, 2),
  status public.order_status,
  created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order_id UUID := gen_random_uuid();
  v_subtotal NUMERIC(10, 2) := 0;
  v_currency TEXT := NULL;
  v_item JSONB;
  v_product RECORD;
  v_plan RECORD;
  v_qty INTEGER;
  v_line_total NUMERIC(10, 2);
  v_created_at TIMESTAMPTZ := NOW();
BEGIN
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Cart must contain at least one item' USING ERRCODE = '22023';
  END IF;

  IF char_length(trim(COALESCE(p_customer_name, ''))) < 2 THEN
    RAISE EXCEPTION 'Customer name is required' USING ERRCODE = '22023';
  END IF;

  IF char_length(trim(COALESCE(p_access_token_hash, ''))) < 32 THEN
    RAISE EXCEPTION 'Trusted access token hash is required' USING ERRCODE = '22023';
  END IF;

  -- First pass: verify every product/plan in DB and calculate total server-side
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := COALESCE((v_item ->> 'quantity')::INTEGER, 0);
    IF v_qty < 1 OR v_qty > 20 THEN
      RAISE EXCEPTION 'Quantity must be between 1 and 20' USING ERRCODE = '22023';
    END IF;

    SELECT p.id, p.name, p.slug, p.availability_status, p.is_published
      INTO v_product
      FROM public.products p
     WHERE p.id = (v_item ->> 'product_id')::UUID;

    IF NOT FOUND OR v_product.is_published IS NOT TRUE THEN
      RAISE EXCEPTION 'Selected product is unavailable' USING ERRCODE = 'P0002';
    END IF;

    IF v_product.availability_status = 'unavailable' THEN
      RAISE EXCEPTION 'Product % is currently unavailable', v_product.name USING ERRCODE = 'P0001';
    END IF;

    SELECT pl.id, pl.product_id, pl.name, pl.duration_label, pl.price, pl.currency, pl.availability_status, pl.is_active
      INTO v_plan
      FROM public.plans pl
     WHERE pl.id = (v_item ->> 'plan_id')::UUID
       AND pl.product_id = v_product.id;

    IF NOT FOUND OR v_plan.is_active IS NOT TRUE THEN
      RAISE EXCEPTION 'Selected plan is unavailable' USING ERRCODE = 'P0002';
    END IF;

    IF v_plan.availability_status = 'unavailable' THEN
      RAISE EXCEPTION 'Plan % for % is currently unavailable', v_plan.name, v_product.name USING ERRCODE = 'P0001';
    END IF;

    IF v_currency IS NULL THEN
      v_currency := v_plan.currency;
    ELSIF v_currency <> v_plan.currency THEN
      RAISE EXCEPTION 'Mixed currencies in a single order are not supported' USING ERRCODE = '22023';
    END IF;

    v_line_total := ROUND(v_plan.price * v_qty, 2);
    v_subtotal := ROUND(v_subtotal + v_line_total, 2);
  END LOOP;

  INSERT INTO public.orders (
    id,
    order_number,
    user_id,
    customer_name,
    customer_email,
    customer_phone,
    customer_note,
    currency,
    subtotal_amount,
    total_amount,
    status,
    access_token_hash,
    created_at,
    updated_at
  )
  VALUES (
    v_order_id,
    p_order_number,
    p_user_id,
    trim(p_customer_name),
    lower(trim(p_customer_email)),
    trim(p_customer_phone),
    NULLIF(trim(COALESCE(p_customer_note, '')), ''),
    COALESCE(v_currency, 'INR'),
    v_subtotal,
    v_subtotal,
    'pending_payment',
    p_access_token_hash,
    v_created_at,
    v_created_at
  );

  -- Second pass: insert immutable historical snapshots into order_items
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := (v_item ->> 'quantity')::INTEGER;

    SELECT p.id, p.name, p.slug
      INTO v_product
      FROM public.products p
     WHERE p.id = (v_item ->> 'product_id')::UUID;

    SELECT pl.id, pl.name, pl.duration_label, pl.price, pl.currency
      INTO v_plan
      FROM public.plans pl
     WHERE pl.id = (v_item ->> 'plan_id')::UUID
       AND pl.product_id = v_product.id;

    v_line_total := ROUND(v_plan.price * v_qty, 2);

    INSERT INTO public.order_items (
      order_id,
      product_id,
      plan_id,
      product_name_snapshot,
      product_slug_snapshot,
      plan_name_snapshot,
      duration_label_snapshot,
      unit_price_snapshot,
      currency_snapshot,
      quantity,
      line_total
    )
    VALUES (
      v_order_id,
      v_product.id,
      v_plan.id,
      v_product.name,
      v_product.slug,
      v_plan.name,
      v_plan.duration_label,
      v_plan.price,
      v_plan.currency,
      v_qty,
      v_line_total
    );
  END LOOP;

  RETURN QUERY
  SELECT
    v_order_id,
    p_order_number,
    COALESCE(v_currency, 'INR'),
    v_subtotal,
    v_subtotal,
    'pending_payment'::public.order_status,
    v_created_at;
END;
$$;

-- 6. Atomic manual UPI payment submission RPC (never auto-verifies)
CREATE OR REPLACE FUNCTION public.submit_manual_payment_atomic(
  p_order_id UUID,
  p_upi_reference TEXT,
  p_payer_upi_id TEXT,
  p_proof_storage_path TEXT,
  p_customer_notes TEXT
)
RETURNS public.payment_submissions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_submission public.payment_submissions%ROWTYPE;
BEGIN
  SELECT * INTO v_order
    FROM public.orders
   WHERE id = p_order_id
     FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found' USING ERRCODE = 'P0002';
  END IF;

  IF v_order.status NOT IN ('pending_payment', 'rejected') THEN
    RAISE EXCEPTION 'Payment has already been submitted or processed for this order'
      USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public.payment_submissions (
    order_id,
    upi_reference,
    payer_upi_id,
    amount_submitted,
    proof_storage_path,
    customer_notes,
    verification_status,
    verified_by,
    verified_at
  )
  VALUES (
    v_order.id,
    trim(p_upi_reference),
    NULLIF(trim(COALESCE(p_payer_upi_id, '')), ''),
    v_order.total_amount,
    NULLIF(trim(COALESCE(p_proof_storage_path, '')), ''),
    NULLIF(trim(COALESCE(p_customer_notes, '')), ''),
    'submitted',
    NULL,
    NULL
  )
  RETURNING * INTO v_submission;

  UPDATE public.orders
     SET status = 'payment_submitted',
         updated_at = NOW()
   WHERE id = v_order.id;

  RETURN v_submission;
END;
$$;

-- 7. Admin-only payment verification & order status update RPC
CREATE OR REPLACE FUNCTION public.admin_review_payment(
  p_submission_id UUID,
  p_decision public.payment_verification_status,
  p_rejection_reason TEXT DEFAULT NULL,
  p_admin_notes TEXT DEFAULT NULL
)
RETURNS public.payment_submissions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_submission public.payment_submissions%ROWTYPE;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only the authorized administrator may verify or reject payments'
      USING ERRCODE = '42501';
  END IF;

  IF p_decision NOT IN ('verified', 'rejected') THEN
    RAISE EXCEPTION 'Decision must be verified or rejected'
      USING ERRCODE = '22023';
  END IF;

  UPDATE public.payment_submissions
     SET verification_status = p_decision,
         verified_by = auth.uid(),
         verified_at = NOW(),
         rejection_reason = CASE
           WHEN p_decision = 'rejected' THEN NULLIF(trim(COALESCE(p_rejection_reason, '')), '')
           ELSE NULL
         END,
         updated_at = NOW()
   WHERE id = p_submission_id
   RETURNING * INTO v_submission;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Payment submission not found' USING ERRCODE = 'P0002';
  END IF;

  UPDATE public.orders
     SET status = CASE
           WHEN p_decision = 'verified' THEN 'payment_verified'::public.order_status
           ELSE 'rejected'::public.order_status
         END,
         admin_notes = COALESCE(NULLIF(trim(COALESCE(p_admin_notes, '')), ''), admin_notes),
         updated_at = NOW()
   WHERE id = v_submission.order_id;

  RETURN v_submission;
END;
$$;

-- 8. Tighten customer payment submission RLS policy to enforce 'submitted' status
DROP POLICY IF EXISTS "Customers can submit payment proof for own pending order" ON public.payment_submissions;
CREATE POLICY "Customers can submit payment proof for own pending order"
  ON public.payment_submissions FOR INSERT
  WITH CHECK (
    verification_status = 'submitted'
    AND verified_by IS NULL
    AND verified_at IS NULL
    AND (
      public.is_admin()
      OR EXISTS (
        SELECT 1 FROM public.orders o
        WHERE o.id = payment_submissions.order_id
          AND o.user_id = auth.uid()
          AND o.status IN ('pending_payment', 'rejected')
      )
    )
  );

-- 9. Restrict RPC execute privileges explicitly
REVOKE ALL ON FUNCTION public.create_order_atomic(TEXT, UUID, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_order_atomic(TEXT, UUID, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB) TO service_role;

REVOKE ALL ON FUNCTION public.submit_manual_payment_atomic(UUID, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_manual_payment_atomic(UUID, TEXT, TEXT, TEXT, TEXT) TO service_role;

REVOKE ALL ON FUNCTION public.admin_review_payment(UUID, public.payment_verification_status, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_review_payment(UUID, public.payment_verification_status, TEXT, TEXT) TO authenticated, service_role;

-- 10. Storage Buckets & RLS Policies
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'payment-proofs',
  'payment-proofs',
  FALSE,
  5242880,
  ARRAY['image/png', 'image/jpeg', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
  SET public = FALSE,
      file_size_limit = 5242880,
      allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/webp'];

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'site-assets',
  'site-assets',
  TRUE,
  5242880,
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE
  SET public = TRUE,
      file_size_limit = 5242880,
      allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];

-- Private payment-proofs policies: NO public read; admin only via RLS (uploads handled server-side)
DROP POLICY IF EXISTS "Admin can view private payment proofs" ON storage.objects;
CREATE POLICY "Admin can view private payment proofs"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'payment-proofs' AND public.is_admin());

DROP POLICY IF EXISTS "Admin can manage private payment proofs" ON storage.objects;
CREATE POLICY "Admin can manage private payment proofs"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'payment-proofs' AND public.is_admin());

-- Public site-assets policies: public read, admin write
DROP POLICY IF EXISTS "Public can view site assets" ON storage.objects;
CREATE POLICY "Public can view site assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'site-assets');

DROP POLICY IF EXISTS "Admin can upload site assets" ON storage.objects;
CREATE POLICY "Admin can upload site assets"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'site-assets' AND public.is_admin());

DROP POLICY IF EXISTS "Admin can update site assets" ON storage.objects;
CREATE POLICY "Admin can update site assets"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'site-assets' AND public.is_admin())
  WITH CHECK (bucket_id = 'site-assets' AND public.is_admin());

DROP POLICY IF EXISTS "Admin can delete site assets" ON storage.objects;
CREATE POLICY "Admin can delete site assets"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'site-assets' AND public.is_admin());
