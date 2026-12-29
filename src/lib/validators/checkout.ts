import { z } from "zod";

export const checkoutItemSchema = z.object({
  productId: z.string().min(1, "Product identifier is required."),
  planId: z.string().min(1, "Plan identifier is required."),
  quantity: z
    .number()
    .int("Quantity must be a whole number.")
    .min(1, "Minimum quantity is 1.")
    .max(20, "Maximum quantity per line item is 20."),
});

export const checkoutSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Enter your full name (at least 2 characters).")
    .max(120, "Name must be 120 characters or fewer."),
  customerEmail: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(160, "Email must be 160 characters or fewer."),
  customerPhone: z
    .string()
    .trim()
    .regex(
      /^[+]?[\d\s\-()]{7,20}$/,
      "Enter a valid phone number (7 to 20 digits)."
    ),
  customerNote: z
    .string()
    .trim()
    .max(500, "Notes must be 500 characters or fewer.")
    .optional()
    .or(z.literal("")),
  items: z
    .array(checkoutItemSchema)
    .min(1, "Your cart is empty. Add at least one subscription plan."),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const paymentSubmissionSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .min(6, "Valid order number is required."),
  upiReference: z
    .string()
    .trim()
    .min(6, "Enter your UPI transaction / UTR reference (min 6 characters).")
    .max(64, "UPI reference must be 64 characters or fewer.")
    .regex(
      /^[A-Za-z0-9_-]+$/,
      "UPI reference may contain only letters, numbers, hyphens, and underscores."
    ),
  payerUpiId: z
    .string()
    .trim()
    .max(100, "UPI ID must be 100 characters or fewer.")
    .refine(
      (val) => val === "" || /^[\w.\-]+@[\w.\-]+$/.test(val),
      "Enter a valid UPI ID (e.g. name@bank) or leave blank."
    )
    .optional()
    .or(z.literal("")),
  notes: z
    .string()
    .trim()
    .max(400, "Notes must be 400 characters or fewer.")
    .optional()
    .or(z.literal("")),
});

export type PaymentSubmissionInput = z.infer<typeof paymentSubmissionSchema>;
