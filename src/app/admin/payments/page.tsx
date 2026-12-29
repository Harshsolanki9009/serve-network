import type { Metadata } from "next";
import { getAdminPaymentQueueData } from "@/lib/admin/queries";
import { AdminPageFrame } from "@/components/admin/admin-page-frame";
import { PaymentVerificationManager } from "@/components/admin/payment-verification-manager";

export const metadata: Metadata = {
  title: "Admin Payment Verification",
  robots: { index: false, follow: false },
};

export default function AdminPaymentsPage() {
  return (
    <AdminPageFrame
      title="Payment Verification"
      description="Manually review submitted UPI UTR references and private payment screenshots before approving orders."
    >
      {async () => {
        const submissions = await getAdminPaymentQueueData();
        return <PaymentVerificationManager initialSubmissions={submissions} />;
      }}
    </AdminPageFrame>
  );
}
