export type UserRole = "admin" | "customer";

export type AvailabilityStatus = "available" | "limited" | "unavailable";

export type OrderStatus =
  | "pending_payment"
  | "payment_submitted"
  | "payment_verified"
  | "processing"
  | "completed"
  | "rejected"
  | "cancelled";

export type PaymentVerificationStatus =
  | "pending"
  | "submitted"
  | "verified"
  | "rejected";

export type EnquiryStatus = "new" | "in_progress" | "resolved" | "archived";

export interface ProductExternalLink {
  title: string;
  url: string;
  kind?: "reference" | "tutorial" | "product";
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Plan {
  id: string;
  product_id: string;
  name: string;
  duration_label: string;
  price: number;
  compare_at_price?: number | null;
  currency: string;
  availability_status: AvailabilityStatus;
  is_student_eligible: boolean;
  is_active: boolean;
  sort_order: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Offer {
  id: string;
  product_id: string | null;
  plan_id?: string | null;
  label: string;
  description: string | null;
  discount_type?: "percentage" | "fixed" | null;
  discount_value?: number | null;
  is_student_offer: boolean;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApiDeliveryDetails {
  accessMethod: string;
  validity: string;
  usageLimits: string;
  deliveryMethod: string;
}

export interface Product {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  logo_url: string | null;
  availability_status: AvailabilityStatus;
  is_featured: boolean;
  is_best_seller?: boolean;
  popularity_score?: number;
  is_student_offer: boolean;
  offer_label: string | null;
  authorization_note: string | null;
  activation_method?: string | null;
  activation_instructions?: string | null;
  warranty_info?: string | null;
  important_notes?: string | null;
  external_links?: ProductExternalLink[] | null;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  category?: Category | null;
  plans?: Plan[];
  offers?: Offer[];
  isDemo?: boolean;
  isDraftListing?: boolean;
  draftPriceInr?: number;
  draftValidity?: string;
  demoFeatures?: string[];
  apiDeliveryDetails?: ApiDeliveryDetails;
}

export interface Enquiry {
  id: string;
  product_id: string | null;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  product_name: string | null;
  selected_plan: string | null;
  message: string;
  source: string;
  status: EnquiryStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_note: string | null;
  currency: string;
  subtotal_amount: number;
  total_amount: number;
  status: OrderStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
  payment_submissions?: PaymentSubmission[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  plan_id: string | null;
  product_name_snapshot: string;
  product_slug_snapshot: string;
  plan_name_snapshot: string;
  duration_label_snapshot: string;
  unit_price_snapshot: number;
  currency_snapshot: string;
  quantity: number;
  line_total: number;
  created_at: string;
}

export interface PaymentSubmission {
  id: string;
  order_id: string;
  upi_reference: string;
  payer_upi_id: string | null;
  amount_submitted: number;
  proof_storage_path: string | null;
  proof_file_name?: string | null;
  customer_notes: string | null;
  verification_status: PaymentVerificationStatus;
  verified_by: string | null;
  verified_at: string | null;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface SiteSettings {
  id: string;
  business_name?: string | null;
  tagline?: string | null;
  upi_id: string | null;
  upi_payee_name: string | null;
  upi_qr_image_url: string | null;
  upi_instructions: string | null;
  whatsapp_number: string | null;
  whatsapp_chat_url?: string | null;
  whatsapp_support_qr_url?: string | null;
  whatsapp_default_message: string | null;
  community_invite_url: string | null;
  community_qr_image_url: string | null;
  community_title: string | null;
  community_description: string | null;
  homepage_banner_title?: string | null;
  homepage_banner_subtitle?: string | null;
  announcement_enabled: boolean;
  announcement_text: string | null;
  announcement_link: string | null;
  support_email: string | null;
  footer_text?: string | null;
  updated_at: string;
}

export interface CartItem {
  productId: string;
  productName: string;
  productSlug: string;
  logoUrl?: string | null;
  planId: string;
  planName: string;
  durationLabel: string;
  unitPrice: number;
  currency: string;
  isStudentEligible: boolean;
  quantity: number;
}
