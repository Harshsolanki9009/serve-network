import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { getProductBySlug, getSiteSettings } from "@/lib/data/catalog";
import { getDemoProductBySlug } from "@/lib/data/demo-catalog";
import { MarketplaceShell } from "@/components/layout/marketplace-shell";
import { ProductDetailClient } from "@/components/marketplace/product-detail-client";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/state-feedback";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product =
      (await getProductBySlug(slug)) ?? getDemoProductBySlug(slug);
    if (!product) {
      return { title: "Product Not Found" };
    }
    return {
      title: product.name,
      description: product.short_description,
    };
  } catch {
    const demo = getDemoProductBySlug(slug);
    if (demo) {
      return {
        title: `${demo.name} (Demo Preview)`,
        description: demo.short_description,
      };
    }
    return { title: "Product Details" };
  }
}

function ProductDetailSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <Skeleton className="h-64 w-full rounded-[22px]" />
        <Skeleton className="h-28 w-full rounded-[22px]" />
      </div>
      <div className="lg:col-span-5">
        <Skeleton className="h-96 w-full rounded-[22px]" />
      </div>
    </div>
  );
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let product = null;
  let settings = await getSiteSettings();
  try {
    [product, settings] = await Promise.all([
      getProductBySlug(slug),
      getSiteSettings(),
    ]);
  } catch (err) {
    const demoFallback = getDemoProductBySlug(slug);
    if (demoFallback) {
      return (
        <ProductDetailClient
          product={demoFallback}
          whatsappNumber={settings.whatsapp_number}
          whatsappChatUrl={settings.whatsapp_chat_url}
        />
      );
    }
    return (
      <ErrorState
        title="Unable to load product"
        description={
          err instanceof Error
            ? err.message
            : "Database error while loading product details."
        }
      />
    );
  }

  const resolvedProduct = product ?? getDemoProductBySlug(slug);

  if (!resolvedProduct) {
    notFound();
  }

  return (
    <ProductDetailClient
      product={resolvedProduct}
      whatsappNumber={settings.whatsapp_number}
      whatsappChatUrl={settings.whatsapp_chat_url}
    />
  );
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const settings = await getSiteSettings();

  return (
    <MarketplaceShell
      announcement={{
        enabled: settings.announcement_enabled,
        text: settings.announcement_text,
        href: settings.announcement_link,
      }}
    >
      <div className="container-page space-y-6 py-10 sm:py-14">
        <Link
          href="/marketplace"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Marketplace</span>
        </Link>

        <Suspense fallback={<ProductDetailSkeleton />}>
          <ProductDetailContent params={params} />
        </Suspense>
      </div>
    </MarketplaceShell>
  );
}
