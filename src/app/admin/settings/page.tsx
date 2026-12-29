import type { Metadata } from "next";
import { getAdminSettingsData } from "@/lib/admin/queries";
import { AdminPageFrame } from "@/components/admin/admin-page-frame";
import { SettingsManager } from "@/components/admin/settings-manager";

export const metadata: Metadata = {
  title: "Admin Website Settings",
  robots: { index: false, follow: false },
};

export default function AdminSettingsPage() {
  return (
    <AdminPageFrame
      title="Website Settings"
      description="Configure business identity, manual UPI instructions, WhatsApp support, QR codes, and announcement banners."
    >
      {async () => {
        const settings = await getAdminSettingsData();
        return <SettingsManager initialSettings={settings} />;
      }}
    </AdminPageFrame>
  );
}
