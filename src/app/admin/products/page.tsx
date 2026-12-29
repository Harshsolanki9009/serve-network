import type { Metadata } from "next";
import { getAdminProductsData } from "@/lib/admin/queries";
import { AdminPageFrame } from "@/components/admin/admin-page-frame";
import { ProductsManager } from "@/components/admin/products-manager";

export const metadata: Metadata = {
  title: "Admin Products",
  robots: { index: false, follow: false },
};

export default function AdminProductsPage() {
  return (
    <AdminPageFrame
      title="Products"
      description="Create, edit, publish, feature, and manage authorized digital subscription products."
    >
      {async () => {
        const { products, categories } = await getAdminProductsData();
        return (
          <ProductsManager
            initialProducts={products}
            categories={categories}
          />
        );
      }}
    </AdminPageFrame>
  );
}
