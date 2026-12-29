import type { Metadata } from "next";
import { getAdminOffersData } from "@/lib/admin/queries";
import { AdminPageFrame } from "@/components/admin/admin-page-frame";
import { OffersManager } from "@/components/admin/offers-manager";

export const metadata: Metadata = {
  title: "Admin Offers & Discounts",
  robots: { index: false, follow: false },
};

export default function AdminOffersPage() {
  return (
    <AdminPageFrame
      title="Offers & Discounts"
      description="Manage promotional offers, discount rules, and validity windows."
    >
      {async () => {
        const { offers, products, plans } = await getAdminOffersData();
        return (
          <OffersManager
            initialOffers={offers}
            products={products}
            plans={plans}
          />
        );
      }}
    </AdminPageFrame>
  );
}
