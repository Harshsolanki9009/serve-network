import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { ServeLogo } from "@/components/brand/serve-logo";
import { AdminLoginForm } from "@/components/admin/admin-login-form";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  const supabaseConfigured = isSupabaseConfigured();

  return (
    <div className="flex min-h-screen flex-col justify-between bg-background px-4 py-8 text-foreground">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <ServeLogo size="sm" />
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Storefront</span>
        </Link>
      </div>

      <main className="my-12">
        <AdminLoginForm supabaseConfigured={supabaseConfigured} />
      </main>

      <p className="text-center text-xs text-subtle-foreground">
        Serve Network &middot; Protected Administrator Access
      </p>
    </div>
  );
}
