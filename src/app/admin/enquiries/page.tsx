import type { Metadata } from "next";
import { getAdminEnquiriesData } from "@/lib/admin/queries";
import { AdminPageFrame } from "@/components/admin/admin-page-frame";
import { EnquiriesManager } from "@/components/admin/enquiries-manager";

export const metadata: Metadata = {
  title: "Admin Enquiries",
  robots: { index: false, follow: false },
};

export default function AdminEnquiriesPage() {
  return (
    <AdminPageFrame
      title="Customer Enquiries"
      description="Review and track customer enquiries submitted via Contact & support flows."
    >
      {async () => {
        const enquiries = await getAdminEnquiriesData();
        return <EnquiriesManager initialEnquiries={enquiries} />;
      }}
    </AdminPageFrame>
  );
}
