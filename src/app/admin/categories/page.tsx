import type { Metadata } from "next";
import { getAdminCategoriesData } from "@/lib/admin/queries";
import { AdminPageFrame } from "@/components/admin/admin-page-frame";
import { CategoriesManager } from "@/components/admin/categories-manager";

export const metadata: Metadata = {
  title: "Admin Categories",
  robots: { index: false, follow: false },
};

export default function AdminCategoriesPage() {
  return (
    <AdminPageFrame
      title="Categories"
      description="Manage product categories, storefront ordering, and category visibility."
    >
      {async () => {
        const categories = await getAdminCategoriesData();
        return <CategoriesManager initialCategories={categories} />;
      }}
    </AdminPageFrame>
  );
}
