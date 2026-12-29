import type { Metadata } from "next";
import { getAdminOrdersData } from "@/lib/admin/queries";
import { AdminPageFrame } from "@/components/admin/admin-page-frame";
import { OrdersManager } from "@/components/admin/orders-manager";

export const metadata: Metadata = {
  title: "Admin Orders",
  robots: { index: false, follow: false },
};

export default function AdminOrdersPage() {
  return (
    <AdminPageFrame
      title="Orders"
      description="Inspect immutable order item snapshots, search orders, and manage fulfillment transitions."
    >
      {async () => {
        const orders = await getAdminOrdersData();
        return <OrdersManager initialOrders={orders} />;
      }}
    </AdminPageFrame>
  );
}
