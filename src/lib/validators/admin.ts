import { z } from "zod";

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const optionalUrlSchema = z
  .string()
  .trim()
  .max(500, "URL must be 500 characters or fewer.")
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/")) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Enter a valid http(s) URL or relative path." }
  )
  .optional()
  .or(z.literal(""));

export const productExternalLinkSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Link title is required.")
    .max(80, "Link title must be 80 characters or fewer."),
  url: z
    .string()
    .trim()
    .max(500, "URL must be 500 characters or fewer.")
    .refine((val) => {
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    }, "Enter a valid https:// or http:// external URL."),
  kind: z.enum(["reference", "tutorial", "product"]).default("reference"),
});

export const categoryMutationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters.")
    .max(80, "Category name must be 80 characters or fewer."),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters.")
    .max(80, "Slug must be 80 characters or fewer.")
    .regex(slugRegex, "Slug must use lowercase letters, numbers, and hyphens."),
  description: z
    .string()
    .trim()
    .max(300, "Description must be 300 characters or fewer.")
    .optional()
    .or(z.literal("")),
  sort_order: z.number().int().min(0).max(9999).default(0),
  is_active: z.boolean().default(true),
});

export const productMutationSchema = z.object({
  category_id: z.string().uuid("Select a valid category.").nullable().optional(),
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters.")
    .max(120, "Product name must be 120 characters or fewer."),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters.")
    .max(120, "Slug must be 120 characters or fewer.")
    .regex(slugRegex, "Slug must use lowercase letters, numbers, and hyphens."),
  short_description: z
    .string()
    .trim()
    .min(5, "Short description must be at least 5 characters.")
    .max(240, "Short description must be 240 characters or fewer."),
  description: z
    .string()
    .trim()
    .min(10, "Full description must be at least 10 characters.")
    .max(6000, "Full description must be 6000 characters or fewer."),
  logo_url: optionalUrlSchema,
  availability_status: z.enum(["available", "limited", "unavailable"]),
  is_featured: z.boolean().default(false),
  is_best_seller: z.boolean().default(false),
  popularity_score: z.number().int().min(0).max(100000).default(0),
  is_student_offer: z.boolean().default(false),
  offer_label: z
    .string()
    .trim()
    .max(60, "Offer label must be 60 characters or fewer.")
    .optional()
    .or(z.literal("")),
  authorization_note: z
    .string()
    .trim()
    .max(500, "Authorization note must be 500 characters or fewer.")
    .optional()
    .or(z.literal("")),
  activation_method: z
    .string()
    .trim()
    .max(160, "Activation method must be 160 characters or fewer.")
    .optional()
    .or(z.literal("")),
  activation_instructions: z
    .string()
    .trim()
    .max(2000, "Activation instructions must be 2000 characters or fewer.")
    .optional()
    .or(z.literal("")),
  warranty_info: z
    .string()
    .trim()
    .max(500, "Warranty info must be 500 characters or fewer.")
    .optional()
    .or(z.literal("")),
  important_notes: z
    .string()
    .trim()
    .max(2000, "Important notes must be 2000 characters or fewer.")
    .optional()
    .or(z.literal("")),
  external_links: z
    .array(productExternalLinkSchema)
    .max(12, "Maximum 12 external links allowed.")
    .default([]),
  is_published: z.boolean().default(false),
  sort_order: z.number().int().min(0).max(9999).default(0),
});

export const planMutationSchema = z
  .object({
    product_id: z.string().uuid("Select a valid product."),
    name: z
      .string()
      .trim()
      .min(2, "Plan name must be at least 2 characters.")
      .max(100, "Plan name must be 100 characters or fewer."),
    duration_label: z
      .string()
      .trim()
      .min(1, "Duration label is required (e.g. 1 Month, 12 Months).")
      .max(60, "Duration label must be 60 characters or fewer."),
    price: z
      .number({ message: "Price must be a valid number." })
      .min(0, "Price cannot be negative.")
      .max(1000000, "Price exceeds supported limit."),
    compare_at_price: z
      .number({ message: "Comparison price must be a valid number." })
      .positive("Comparison price must be greater than 0.")
      .max(1000000, "Comparison price exceeds supported limit.")
      .nullable()
      .optional(),
    currency: z
      .string()
      .trim()
      .length(3, "Currency must be a 3-letter ISO code (e.g. INR).")
      .transform((val) => val.toUpperCase())
      .default("INR"),
    availability_status: z.enum(["available", "limited", "unavailable"]),
    is_student_eligible: z.boolean().default(false),
    is_active: z.boolean().default(true),
    sort_order: z.number().int().min(0).max(9999).default(0),
    notes: z
      .string()
      .trim()
      .max(300, "Notes must be 300 characters or fewer.")
      .optional()
      .or(z.literal("")),
  })
  .refine(
    (data) =>
      data.compare_at_price === null ||
      data.compare_at_price === undefined ||
      data.compare_at_price > data.price,
    {
      message: "Comparison price must be strictly greater than selling price.",
      path: ["compare_at_price"],
    }
  );

export const offerMutationSchema = z
  .object({
    product_id: z.string().uuid("Select a valid product.").nullable().optional(),
    plan_id: z.string().uuid("Select a valid plan.").nullable().optional(),
    label: z
      .string()
      .trim()
      .min(2, "Offer label must be at least 2 characters.")
      .max(80, "Offer label must be 80 characters or fewer."),
    description: z
      .string()
      .trim()
      .max(400, "Description must be 400 characters or fewer.")
      .optional()
      .or(z.literal("")),
    discount_type: z.enum(["percentage", "fixed"]).nullable().optional(),
    discount_value: z
      .number()
      .min(0, "Discount value cannot be negative.")
      .nullable()
      .optional(),
    is_student_offer: z.boolean().default(false),
    is_active: z.boolean().default(true),
    starts_at: z.string().datetime({ offset: true }).nullable().optional(),
    ends_at: z.string().datetime({ offset: true }).nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.discount_type &&
      (data.discount_value === null || data.discount_value === undefined)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Provide a discount value when discount type is selected.",
        path: ["discount_value"],
      });
    }
    if (
      data.discount_type === "percentage" &&
      data.discount_value !== null &&
      data.discount_value !== undefined &&
      data.discount_value > 100
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Percentage discount cannot exceed 100%.",
        path: ["discount_value"],
      });
    }
    if (data.starts_at && data.ends_at) {
      if (new Date(data.ends_at).getTime() <= new Date(data.starts_at).getTime()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Expiry date must be later than start date.",
          path: ["ends_at"],
        });
      }
    }
  });

export const siteSettingsMutationSchema = z.object({
  business_name: z
    .string()
    .trim()
    .max(120, "Business name must be 120 characters or fewer.")
    .optional()
    .or(z.literal("")),
  tagline: z
    .string()
    .trim()
    .max(200, "Tagline must be 200 characters or fewer.")
    .optional()
    .or(z.literal("")),
  upi_id: z
    .string()
    .trim()
    .max(120, "UPI ID must be 120 characters or fewer.")
    .refine(
      (val) => val === "" || /^[\w.\-]+@[\w.\-]+$/.test(val),
      "Enter a valid UPI ID (e.g. handle@bank) or leave blank."
    )
    .optional()
    .or(z.literal("")),
  upi_payee_name: z
    .string()
    .trim()
    .max(120, "UPI payee name must be 120 characters or fewer.")
    .optional()
    .or(z.literal("")),
  upi_qr_image_url: optionalUrlSchema,
  upi_instructions: z
    .string()
    .trim()
    .max(600, "UPI instructions must be 600 characters or fewer.")
    .optional()
    .or(z.literal("")),
  whatsapp_number: z
    .string()
    .trim()
    .max(25, "WhatsApp number must be 25 characters or fewer.")
    .refine(
      (val) => val === "" || /^[+]?[\d\s\-()]{7,20}$/.test(val),
      "Enter a valid phone number or leave blank."
    )
    .optional()
    .or(z.literal("")),
  whatsapp_chat_url: optionalUrlSchema,
  whatsapp_support_qr_url: optionalUrlSchema,
  whatsapp_default_message: z
    .string()
    .trim()
    .max(300, "Default WhatsApp message must be 300 characters or fewer.")
    .optional()
    .or(z.literal("")),
  community_invite_url: optionalUrlSchema,
  community_qr_image_url: optionalUrlSchema,
  community_title: z
    .string()
    .trim()
    .max(120, "Community title must be 120 characters or fewer.")
    .optional()
    .or(z.literal("")),
  community_description: z
    .string()
    .trim()
    .max(400, "Community description must be 400 characters or fewer.")
    .optional()
    .or(z.literal("")),
  homepage_banner_title: z
    .string()
    .trim()
    .max(180, "Banner title must be 180 characters or fewer.")
    .optional()
    .or(z.literal("")),
  homepage_banner_subtitle: z
    .string()
    .trim()
    .max(300, "Banner subtitle must be 300 characters or fewer.")
    .optional()
    .or(z.literal("")),
  announcement_enabled: z.boolean().default(false),
  announcement_text: z
    .string()
    .trim()
    .max(240, "Announcement text must be 240 characters or fewer.")
    .optional()
    .or(z.literal("")),
  announcement_link: optionalUrlSchema,
  support_email: z
    .string()
    .trim()
    .email("Enter a valid support email.")
    .max(160)
    .optional()
    .or(z.literal("")),
  footer_text: z
    .string()
    .trim()
    .max(400, "Footer text must be 400 characters or fewer.")
    .optional()
    .or(z.literal("")),
});

export const enquirySubmissionSchema = z.object({
  customer_name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(120),
  customer_email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(160)
    .optional()
    .or(z.literal("")),
  customer_phone: z
    .string()
    .trim()
    .max(25)
    .optional()
    .or(z.literal("")),
  product_id: z.string().uuid().nullable().optional(),
  product_name: z.string().trim().max(120).optional().or(z.literal("")),
  selected_plan: z.string().trim().max(120).optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(5, "Please describe your question or request.")
    .max(2000),
  source: z.enum(["contact", "product", "whatsapp"]).default("contact"),
});

export const enquiryStatusUpdateSchema = z.object({
  status: z.enum(["new", "in_progress", "resolved", "archived"]),
  admin_notes: z.string().trim().max(1000).optional().or(z.literal("")),
});

export function isOfferCurrentlyActive(
  offer: {
    is_active: boolean;
    starts_at: string | null;
    ends_at: string | null;
  },
  now = new Date()
): boolean {
  if (!offer.is_active) return false;
  const nowMs = now.getTime();
  if (offer.starts_at && new Date(offer.starts_at).getTime() > nowMs) {
    return false;
  }
  if (offer.ends_at && new Date(offer.ends_at).getTime() <= nowMs) {
    return false;
  }
  return true;
}

export function calculateOfferAdjustedPrice(
  basePrice: number,
  offer: {
    discount_type?: "percentage" | "fixed" | null;
    discount_value?: number | null;
    is_active: boolean;
    starts_at: string | null;
    ends_at: string | null;
  } | null,
  now = new Date()
): number {
  if (!offer || !isOfferCurrentlyActive(offer, now)) {
    return basePrice;
  }
  if (
    !offer.discount_type ||
    offer.discount_value === null ||
    offer.discount_value === undefined
  ) {
    return basePrice;
  }
  if (offer.discount_type === "percentage") {
    const factor = Math.max(0, 1 - offer.discount_value / 100);
    return Number((basePrice * factor).toFixed(2));
  }
  return Number(Math.max(0, basePrice - offer.discount_value).toFixed(2));
}
