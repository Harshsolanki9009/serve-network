# Serve Network — Database & Security Architecture (Phases 2–3)

## 1. Tables & Migrations

SQL migrations:
- [`supabase/migrations/0001_initial_schema.sql`](./migrations/0001_initial_schema.sql)
- [`supabase/migrations/0002_phase3_backend_and_storage.sql`](./migrations/0002_phase3_backend_and_storage.sql)

Tables:
1. **`profiles`**: Linked 1:1 with `auth.users(id)`. Enforces a single authorized administrator via partial unique index `idx_profiles_single_admin` (`WHERE role = 'admin'`). Auto-populated as `'customer'` via `on_auth_user_created`.
2. **`categories`**: Product categories (`id`, `name`, `slug`, `description`, `sort_order`, `is_active`).
3. **`products`**: Subscription listings (`id`, `category_id`, `name`, `slug`, `short_description`, `description`, `logo_url`, `availability_status`, `is_featured`, `is_student_offer`, `offer_label`, `authorization_note`, `is_published`, `sort_order`).
4. **`plans`**: Pricing tiers per product (`id`, `product_id`, `name`, `duration_label`, `price`, `currency`, `availability_status`, `is_student_eligible`, `is_active`, `sort_order`, `notes`).
5. **`offers`**: Promotional and student offer metadata (`id`, `product_id`, `label`, `description`, `is_student_offer`, `is_active`, `starts_at`, `ends_at`).
6. **`orders`**: Customer checkout orders with unique `order_number`, optional `user_id`, and `access_token_hash` (SHA-256 hash of cryptographic order token for trusted guest order lookup/payment submission).
   - `order_status`: `pending_payment`, `payment_submitted`, `payment_verified`, `processing`, `completed`, `rejected`, `cancelled`.
7. **`order_items`**: Immutable historical snapshots of purchased items (`product_name_snapshot`, `product_slug_snapshot`, `plan_name_snapshot`, `duration_label_snapshot`, `unit_price_snapshot`, `currency_snapshot`, `quantity`, `line_total`).
8. **`payment_submissions`**: Manual UPI verification records (`order_id`, `upi_reference`, `payer_upi_id`, `amount_submitted`, `proof_storage_path`, `customer_notes`, `verification_status`, `verified_by`, `verified_at`, `rejection_reason`).
   - `payment_verification_status`: `pending`, `submitted`, `verified`, `rejected`.
   - `idx_payment_submissions_unique_ref` prevents duplicate UTR submissions across active/verified submissions.
9. **`site_settings`**: Singleton configuration row (`upi_id`, `upi_payee_name`, `upi_qr_image_url`, `upi_instructions`, `whatsapp_number`, `whatsapp_default_message`, `community_invite_url`, `community_qr_image_url`, `announcement_enabled`, `announcement_text`, `announcement_link`, `support_email`).

## 2. Atomic Server-Side RPCs

- **`create_order_atomic`**: Looks up published `products` and active `plans` from PostgreSQL (never trusting client prices), rejects `unavailable` items, computes `line_total` and `total_amount` server-side, and inserts `orders` + `order_items` atomically.
- **`submit_manual_payment_atomic`**: Locks the order row, enforces `pending_payment` / `rejected` state, inserts `payment_submissions` (`verification_status = 'submitted'`, `verified_by = NULL`), and transitions order status to `payment_submitted`.
- **`admin_review_payment`**: Restricted via `public.is_admin()`. Sets `verification_status` to `'verified'` or `'rejected'`, records `verified_by = auth.uid()` and `verified_at = NOW()`, and updates `orders.status` (`'payment_verified'` or `'rejected'`).

## 3. Row Level Security & Storage Policies

- **Public read**: Active `categories`, published `products`, active `plans` for published products, active `offers`, and `site_settings`.
- **Admin write**: Catalog, settings, and payment verification operations restricted to `public.is_admin()`.
- **Customer isolation**: Authenticated customers read only their own `orders`, `order_items`, and `payment_submissions` (`user_id = auth.uid()`); guest checkout orders use an `HttpOnly` cryptographic token verified via `timingSafeEqual` against `access_token_hash` (never email alone).
- **Private Storage (`payment-proofs`)**: `public = FALSE`, 5 MB limit, PNG/JPEG/WebP only (plus server-side magic-byte check). No public read access; only `public.is_admin()` can inspect stored proofs.
