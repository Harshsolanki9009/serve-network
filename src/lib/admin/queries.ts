import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  Category,
  Enquiry,
  Offer,
  Order,
  OrderStatus,
  PaymentSubmission,
  Plan,
  Product,
  Profile,
  SiteSettings,
} from "@/types/marketplace";

export interface AdminOverviewStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  pendingPaymentVerifications: number;
  totalCustomers: number;
  publishedProducts: number;
  verifiedRevenue: number;
  statusDistribution: Record<OrderStatus, number>;
  recentOrders: Order[];
  latestSubmissions: (PaymentSubmission & {
    order?: Pick<Order, "id" | "order_number" | "customer_name" | "customer_email" | "currency" | "total_amount" | "status"> | null;
  })[];
}

export interface AdminCustomerSummary {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  totalOrders: number;
  verifiedSpending: number;
  currency: string;
  createdAt: string;
  source: "profile" | "guest_checkout";
}

const EMPTY_STATUS_DISTRIBUTION: Record<OrderStatus, number> = {
  pending_payment: 0,
  payment_submitted: 0,
  payment_verified: 0,
  processing: 0,
  completed: 0,
  rejected: 0,
  cancelled: 0,
};

export async function getAdminOverviewData(): Promise<AdminOverviewStats> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      totalOrders: 0,
      pendingOrders: 0,
      completedOrders: 0,
      pendingPaymentVerifications: 0,
      totalCustomers: 0,
      publishedProducts: 0,
      verifiedRevenue: 0,
      statusDistribution: { ...EMPTY_STATUS_DISTRIBUTION },
      recentOrders: [],
      latestSubmissions: [],
    };
  }

  const [ordersRes, submissionsRes, productsRes, profilesRes] =
    await Promise.all([
      supabase
        .from("orders")
        .select(
          "id, order_number, user_id, customer_name, customer_email, customer_phone, currency, subtotal_amount, total_amount, status, created_at, updated_at"
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("payment_submissions")
        .select(
          "*, order:orders(id, order_number, customer_name, customer_email, currency, total_amount, status)"
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("products")
        .select("id, is_published"),
      supabase
        .from("profiles")
        .select("id, role")
        .eq("role", "customer"),
    ]);

  const orders = (ordersRes.data ?? []) as Order[];
  const submissions = (submissionsRes.data ?? []) as AdminOverviewStats["latestSubmissions"];
  const products = (productsRes.data ?? []) as { id: string; is_published: boolean }[];
  const customerProfiles = (profilesRes.data ?? []) as { id: string }[];

  const statusDistribution: Record<OrderStatus, number> = {
    ...EMPTY_STATUS_DISTRIBUTION,
  };

  let verifiedRevenue = 0;
  for (const order of orders) {
    statusDistribution[order.status] =
      (statusDistribution[order.status] ?? 0) + 1;
    if (
      order.status === "payment_verified" ||
      order.status === "processing" ||
      order.status === "completed"
    ) {
      verifiedRevenue += Number(order.total_amount || 0);
    }
  }

  const distinctOrderEmails = new Set(
    orders.map((o) => o.customer_email.toLowerCase())
  );

  return {
    totalOrders: orders.length,
    pendingOrders:
      statusDistribution.pending_payment + statusDistribution.payment_submitted,
    completedOrders: statusDistribution.completed,
    pendingPaymentVerifications: submissions.filter(
      (s) =>
        s.verification_status === "pending" ||
        s.verification_status === "submitted"
    ).length,
    totalCustomers: Math.max(
      customerProfiles.length,
      distinctOrderEmails.size
    ),
    publishedProducts: products.filter((p) => p.is_published).length,
    verifiedRevenue: Number(verifiedRevenue.toFixed(2)),
    statusDistribution,
    recentOrders: orders.slice(0, 8),
    latestSubmissions: submissions.slice(0, 8),
  };
}

export async function getAdminProductsData(): Promise<{
  products: Product[];
  categories: Category[];
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { products: [], categories: [] };

  const [productsRes, categoriesRes] = await Promise.all([
    supabase
      .from("products")
      .select("*, category:categories(*), plans(*)")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true }),
  ]);

  return {
    products: (productsRes.data ?? []) as Product[],
    categories: (categoriesRes.data ?? []) as Category[],
  };
}

export async function getAdminCategoriesData(): Promise<Category[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  return (data ?? []) as Category[];
}

export async function getAdminPlansData(): Promise<{
  plans: (Plan & { product?: Pick<Product, "id" | "name" | "slug"> | null })[];
  products: Pick<Product, "id" | "name" | "slug">[];
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { plans: [], products: [] };

  const [plansRes, productsRes] = await Promise.all([
    supabase
      .from("plans")
      .select("*, product:products(id, name, slug)")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase
      .from("products")
      .select("id, name, slug")
      .order("name", { ascending: true }),
  ]);

  return {
    plans: (plansRes.data ?? []) as (Plan & {
      product?: Pick<Product, "id" | "name" | "slug"> | null;
    })[],
    products: (productsRes.data ?? []) as Pick<Product, "id" | "name" | "slug">[],
  };
}

export async function getAdminOffersData(): Promise<{
  offers: (Offer & {
    product?: Pick<Product, "id" | "name" | "slug"> | null;
    plan?: Pick<Plan, "id" | "name" | "duration_label"> | null;
  })[];
  products: Pick<Product, "id" | "name" | "slug">[];
  plans: Pick<Plan, "id" | "product_id" | "name" | "duration_label">[];
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { offers: [], products: [], plans: [] };

  const [offersRes, productsRes, plansRes] = await Promise.all([
    supabase
      .from("offers")
      .select(
        "*, product:products(id, name, slug), plan:plans(id, name, duration_label)"
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("products")
      .select("id, name, slug")
      .order("name", { ascending: true }),
    supabase
      .from("plans")
      .select("id, product_id, name, duration_label")
      .order("name", { ascending: true }),
  ]);

  return {
    offers: (offersRes.data ?? []) as (Offer & {
      product?: Pick<Product, "id" | "name" | "slug"> | null;
      plan?: Pick<Plan, "id" | "name" | "duration_label"> | null;
    })[],
    products: (productsRes.data ?? []) as Pick<Product, "id" | "name" | "slug">[],
    plans: (plansRes.data ?? []) as Pick<
      Plan,
      "id" | "product_id" | "name" | "duration_label"
    >[],
  };
}

export async function getAdminOrdersData(): Promise<Order[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("orders")
    .select(
      "id, order_number, user_id, customer_name, customer_email, customer_phone, customer_note, currency, subtotal_amount, total_amount, status, admin_notes, created_at, updated_at, items:order_items(*), payment_submissions(*)"
    )
    .order("created_at", { ascending: false });

  return (data ?? []) as Order[];
}

export async function getAdminPaymentQueueData(): Promise<
  (PaymentSubmission & {
    order?: Pick<
      Order,
      | "id"
      | "order_number"
      | "customer_name"
      | "customer_email"
      | "customer_phone"
      | "currency"
      | "total_amount"
      | "status"
      | "created_at"
    > | null;
  })[]
> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("payment_submissions")
    .select(
      "*, order:orders(id, order_number, customer_name, customer_email, customer_phone, currency, total_amount, status, created_at)"
    )
    .order("created_at", { ascending: false });

  return (data ?? []) as (PaymentSubmission & {
    order?: Pick<
      Order,
      | "id"
      | "order_number"
      | "customer_name"
      | "customer_email"
      | "customer_phone"
      | "currency"
      | "total_amount"
      | "status"
      | "created_at"
    > | null;
  })[];
}

export async function getAdminCustomersData(): Promise<AdminCustomerSummary[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const [profilesRes, ordersRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, email, full_name, phone, role, created_at")
      .eq("role", "customer")
      .order("created_at", { ascending: false }),
    supabase
      .from("orders")
      .select(
        "id, user_id, customer_name, customer_email, customer_phone, currency, total_amount, status, created_at"
      )
      .order("created_at", { ascending: false }),
  ]);

  const profiles = (profilesRes.data ?? []) as Profile[];
  const orders = (ordersRes.data ?? []) as Order[];

  const map = new Map<string, AdminCustomerSummary>();

  for (const profile of profiles) {
    const key = profile.email.toLowerCase();
    map.set(key, {
      id: profile.id,
      name: profile.full_name || "Registered Customer",
      email: profile.email,
      phone: profile.phone,
      totalOrders: 0,
      verifiedSpending: 0,
      currency: "INR",
      createdAt: profile.created_at,
      source: "profile",
    });
  }

  for (const order of orders) {
    const key = order.customer_email.toLowerCase();
    const existing = map.get(key);
    const isVerifiedOrder =
      order.status === "payment_verified" ||
      order.status === "processing" ||
      order.status === "completed";

    if (existing) {
      existing.totalOrders += 1;
      if (isVerifiedOrder) {
        existing.verifiedSpending = Number(
          (existing.verifiedSpending + Number(order.total_amount || 0)).toFixed(2)
        );
      }
      if (!existing.phone && order.customer_phone) {
        existing.phone = order.customer_phone;
      }
    } else {
      map.set(key, {
        id: `guest-${key}`,
        name: order.customer_name,
        email: order.customer_email,
        phone: order.customer_phone,
        totalOrders: 1,
        verifiedSpending: isVerifiedOrder ? Number(order.total_amount || 0) : 0,
        currency: order.currency || "INR",
        createdAt: order.created_at,
        source: "guest_checkout",
      });
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getAdminSettingsData(): Promise<SiteSettings | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("site_settings")
    .select("*")
    .limit(1)
    .maybeSingle();

  return (data as SiteSettings) ?? null;
}

export async function getAdminEnquiriesData(): Promise<Enquiry[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("enquiries")
    .select("*")
    .order("created_at", { ascending: false });

  return (data ?? []) as Enquiry[];
}
