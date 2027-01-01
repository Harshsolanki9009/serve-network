import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { requireAdmin, type AuthenticatedAdmin } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/admin-shell";
import { Skeleton } from "@/components/ui/skeleton";

interface AdminPageFrameProps {
  title: string;
  description?: string;
  children: (admin: AuthenticatedAdmin) => Promise<ReactNode> | ReactNode;
}

async function AdminFrameInner({
  title,
  description,
  children,
}: AdminPageFrameProps) {
  // Defer session checks and admin queries to request time under Cache Components
  // so @supabase/ssr auth internals (Date.now) never run during prerender validation.
  await connection();
  const admin = await requireAdmin();
  const content = await children(admin);

  return (
    <AdminShell
      adminEmail={admin.email}
      title={title}
      description={description}
    >
      {content}
    </AdminShell>
  );
}

function AdminFrameSkeleton() {
  return (
    <div className="min-h-screen bg-background p-6 sm:p-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <Skeleton className="h-10 w-64 rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-28 rounded-[20px]" />
          <Skeleton className="h-28 rounded-[20px]" />
          <Skeleton className="h-28 rounded-[20px]" />
          <Skeleton className="h-28 rounded-[20px]" />
        </div>
        <Skeleton className="h-72 rounded-[22px]" />
      </div>
    </div>
  );
}

export function AdminPageFrame(props: AdminPageFrameProps) {
  return (
    <Suspense fallback={<AdminFrameSkeleton />}>
      <AdminFrameInner {...props} />
    </Suspense>
  );
}
