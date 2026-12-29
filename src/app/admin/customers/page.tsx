import type { Metadata } from "next";
import { getAdminCustomersData } from "@/lib/admin/queries";
import { AdminPageFrame } from "@/components/admin/admin-page-frame";
import { CustomersTable } from "@/components/admin/customers-table";

export const metadata: Metadata = {
  title: "Admin Customers",
  robots: { index: false, follow: false },
};

export default function AdminCustomersPage() {
  return (
    <AdminPageFrame
      title="Customers"
      description="Verified customer directory aggregated from profiles and checkout orders."
    >
      {async () => {
        const customers = await getAdminCustomersData();
        return <CustomersTable customers={customers} />;
      }}
    </AdminPageFrame>
  );
}
