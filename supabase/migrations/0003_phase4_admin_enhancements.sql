-- =============================================================================
-- Serve Network — Phase 4 Admin Dashboard Schema Enhancements
-- Builds incrementally on 0001_initial_schema.sql and 0002_phase3_backend_and_storage.sql
-- =============================================================================

-- 1. Optional genuine comparison price on plans
ALTER TABLE public.plans
  ADD COLUMN IF NOT EXISTS compare_at_price NUMERIC(10, 2);

DO $$ BEGIN
  ALTER TABLE public.plans
    ADD CONSTRAINT chk_plans_compare_at_price
    CHECK (compare_at_price IS NULL OR compare_at_price > price);
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 2. Offer discount rules and optional plan targeting
ALTER TABLE public.offers
  ADD COLUMN IF NOT EXISTS plan_id UUID REFERENCES public.plans(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS discount_type TEXT,
  ADD COLUMN IF NOT EXISTS discount_value NUMERIC(10, 2);

DO $$ BEGIN
  ALTER TABLE public.offers
    ADD CONSTRAINT chk_offers_discount_type
    CHECK (discount_type IS NULL OR discount_type IN ('percentage', 'fixed'));
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE public.offers
    ADD CONSTRAINT chk_offers_discount_value
    CHECK (
      discount_value IS NULL
      OR (
        discount_value >= 0
        AND (discount_type IS DISTINCT FROM 'percentage' OR discount_value <= 100)
      )
    );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS idx_offers_plan_active
  ON public.offers (plan_id, is_active);

-- 3. Business identity & footer settings on site_settings
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS business_name TEXT,
  ADD COLUMN IF NOT EXISTS tagline TEXT,
  ADD COLUMN IF NOT EXISTS footer_text TEXT;

-- 4. Harden admin_review_payment against duplicate verification & invalid transitions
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
  v_order public.orders%ROWTYPE;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only the authorized administrator may verify or reject payments'
      USING ERRCODE = '42501';
  END IF;

  IF p_decision NOT IN ('verified', 'rejected') THEN
    RAISE EXCEPTION 'Decision must be verified or rejected'
      USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_submission
    FROM public.payment_submissions
   WHERE id = p_submission_id
     FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Payment submission not found' USING ERRCODE = 'P0002';
  END IF;

  IF v_submission.verification_status IN ('verified', 'rejected') THEN
    RAISE EXCEPTION 'Payment submission has already been reviewed (%).', v_submission.verification_status
      USING ERRCODE = 'P0001';
  END IF;

  SELECT * INTO v_order
    FROM public.orders
   WHERE id = v_submission.order_id
     FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Associated order not found' USING ERRCODE = 'P0002';
  END IF;

  IF v_order.status NOT IN ('payment_submitted', 'pending_payment') THEN
    RAISE EXCEPTION 'Order status (%) does not allow payment review.', v_order.status
      USING ERRCODE = 'P0001';
  END IF;

  IF p_decision = 'rejected' AND char_length(trim(COALESCE(p_rejection_reason, ''))) = 0 THEN
    RAISE EXCEPTION 'Rejection reason is required when rejecting a payment'
      USING ERRCODE = '22023';
  END IF;

  UPDATE public.payment_submissions
     SET verification_status = p_decision,
         verified_by = auth.uid(),
         verified_at = NOW(),
         rejection_reason = CASE
           WHEN p_decision = 'rejected' THEN trim(p_rejection_reason)
           ELSE NULL
         END,
         updated_at = NOW()
   WHERE id = p_submission_id
   RETURNING * INTO v_submission;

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

-- 5. Helper to compute effective offer-adjusted unit price only for active, non-expired offers
CREATE OR REPLACE FUNCTION public.is_offer_currently_valid(
  p_is_active BOOLEAN,
  p_starts_at TIMESTAMPTZ,
  p_ends_at TIMESTAMPTZ
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE(p_is_active, FALSE) = TRUE
    AND (p_starts_at IS NULL OR p_starts_at <= NOW())
    AND (p_ends_at IS NULL OR p_ends_at > NOW());
$$;
