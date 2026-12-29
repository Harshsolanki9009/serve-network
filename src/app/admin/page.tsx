import type { Metadata } from "next";
import { getAdminOverviewData } from "@/lib/admin/queries";
import { AdminPageFrame } from "@/components/admin/admin-page-frame";
import { OverviewDashboard } from "@/components/admin/overview-dashboard";

export const metadata: Metadata = {
  title: "Admin Overview",
  robots: { index: false, follow: false },
};

export default function AdminOverviewPage() {
  return (
    <AdminPageFrame
      title="Overview"
      description="Live marketplace metrics, revenue from verified payments, recent orders, and pending manual UPI submissions."
    >
      {async () => {
        const stats = await getAdminOverviewData();
        return <OverviewDashboard stats={stats} />;
      }}
    </AdminPageFrame>
  );
}
