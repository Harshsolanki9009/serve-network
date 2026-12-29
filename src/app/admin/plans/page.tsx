import type { Metadata } from "next";
import { getAdminPlansData } from "@/lib/admin/queries";
import { AdminPageFrame } from "@/components/admin/admin-page-frame";
import { PlansManager } from "@/components/admin/plans-manager";

export const metadata: Metadata = {
  title: "Admin Subscription Plans",
  robots: { index: false, follow: false },
};

export default function AdminPlansPage() {
  return (
    <AdminPageFrame
      title="Subscription Plans"
      description="Configure durations, selling prices, optional comparison prices, and plan availability."
    >
      {async () => {
        const { plans, products } = await getAdminPlansData();
        return <PlansManager initialPlans={plans} products={products} />;
      }}
    </AdminPageFrame>
  );
}
