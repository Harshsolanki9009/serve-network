"use client";

import { useState } from "react";
import { Save, Upload } from "lucide-react";
import { useAdminToast } from "@/components/admin/admin-toast";
import type { SiteSettings } from "@/types/marketplace";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface SettingsManagerProps {
  initialSettings: SiteSettings | null;
}

export function SettingsManager({ initialSettings }: SettingsManagerProps) {
  const { notify } = useAdminToast();
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const [form, setForm] = useState({
    business_name: initialSettings?.business_name ?? "",
    tagline: initialSettings?.tagline ?? "",
    upi_id: initialSettings?.upi_id ?? "",
    upi_payee_name: initialSettings?.upi_payee_name ?? "",
    upi_qr_image_url: initialSettings?.upi_qr_image_url ?? "",
    upi_instructions: initialSettings?.upi_instructions ?? "",
    whatsapp_number: initialSettings?.whatsapp_number ?? "",
    whatsapp_default_message: initialSettings?.whatsapp_default_message ?? "",
    community_invite_url: initialSettings?.community_invite_url ?? "",
    community_qr_image_url: initialSettings?.community_qr_image_url ?? "",
    community_title: initialSettings?.community_title ?? "",
    community_description: initialSettings?.community_description ?? "",
    announcement_enabled: initialSettings?.announcement_enabled ?? false,
    announcement_text: initialSettings?.announcement_text ?? "",
    announcement_link: initialSettings?.announcement_link ?? "",
    support_email: initialSettings?.support_email ?? "",
    footer_text: initialSettings?.footer_text ?? "",
  });

  async function uploadQr(
    folder: "upi-qr" | "community-qr",
    targetField: "upi_qr_image_url" | "community_qr_image_url",
    file: File | null
  ) {
    if (!file) return;
    setUploadingField(targetField);
    try {
      const fd = new FormData();
      fd.append("folder", folder);
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.publicUrl) {
        notify({ tone: "error", title: "Upload failed", description: data.error });
        return;
      }
      setForm((prev) => ({ ...prev, [targetField]: data.publicUrl }));
      notify({ tone: "success", title: "QR image uploaded" });
    } catch {
      notify({ tone: "error", title: "Network error during upload" });
    } finally {
      setUploadingField(null);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        notify({ tone: "error", title: "Save failed", description: data.error });
        return;
      }
      notify({
        tone: "success",
        title: "Website settings saved",
        description: "Storefront cache invalidated.",
      });
    } catch {
      notify({ tone: "error", title: "Network error" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base text-foreground">
            Business Identity &amp; Footer
          </CardTitle>
          <CardDescription>
            Configure Serve Network branding, tagline, and footer information.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="set-bname">Business Display Name</Label>
            <Input
              id="set-bname"
              value={form.business_name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, business_name: e.target.value }))
              }
              placeholder="Serve Network"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="set-tagline">Website Tagline</Label>
            <Input
              id="set-tagline"
              value={form.tagline}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, tagline: e.target.value }))
              }
              placeholder="Your Digital World. One Marketplace."
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="set-footer">Footer Information</Label>
            <Textarea
              id="set-footer"
              rows={2}
              value={form.footer_text}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, footer_text: e.target.value }))
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base text-foreground">
            Manual UPI Payment Configuration
          </CardTitle>
          <CardDescription>
            Displayed to customers immediately after order creation. Leave empty
            until your real UPI account is ready.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="set-upi-id">UPI ID</Label>
            <Input
              id="set-upi-id"
              value={form.upi_id}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, upi_id: e.target.value }))
              }
              placeholder="handle@bank"
              className="font-mono"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="set-upi-name">UPI Account Display Name</Label>
            <Input
              id="set-upi-name"
              value={form.upi_payee_name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, upi_payee_name: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="set-upi-qr">Payment QR Image URL</Label>
            <div className="flex flex-wrap gap-2">
              <Input
                id="set-upi-qr"
                value={form.upi_qr_image_url}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    upi_qr_image_url: e.target.value,
                  }))
                }
                placeholder="https://... or upload PNG/JPG/WebP"
                className="flex-1"
              />
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-surface-secondary px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary/40">
                <Upload className="size-3.5 text-primary" />
                <span>
                  {uploadingField === "upi_qr_image_url"
                    ? "Uploading..."
                    : "Upload QR"}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(e) =>
                    void uploadQr(
                      "upi-qr",
                      "upi_qr_image_url",
                      e.target.files?.[0] ?? null
                    )
                  }
                />
              </label>
            </div>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="set-upi-inst">Payment Instructions</Label>
            <Textarea
              id="set-upi-inst"
              rows={2}
              value={form.upi_instructions}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  upi_instructions: e.target.value,
                }))
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base text-foreground">
            WhatsApp, Community &amp; Support
          </CardTitle>
          <CardDescription>
            Configure support channels and community QR invitation.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="set-wa">WhatsApp Contact Number</Label>
            <Input
              id="set-wa"
              value={form.whatsapp_number}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, whatsapp_number: e.target.value }))
              }
              placeholder="+91 ..."
              className="font-mono"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="set-email">Support Email</Label>
            <Input
              id="set-email"
              type="email"
              value={form.support_email}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, support_email: e.target.value }))
              }
              placeholder="support@yourdomain.com"
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="set-invite">WhatsApp Community Invite Link</Label>
            <Input
              id="set-invite"
              value={form.community_invite_url}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  community_invite_url: e.target.value,
                }))
              }
              placeholder="https://chat.whatsapp.com/..."
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="set-comm-qr">Community QR Image URL</Label>
            <div className="flex flex-wrap gap-2">
              <Input
                id="set-comm-qr"
                value={form.community_qr_image_url}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    community_qr_image_url: e.target.value,
                  }))
                }
                placeholder="https://... or upload QR image"
                className="flex-1"
              />
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-surface-secondary px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary/40">
                <Upload className="size-3.5 text-primary" />
                <span>
                  {uploadingField === "community_qr_image_url"
                    ? "Uploading..."
                    : "Upload QR"}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(e) =>
                    void uploadQr(
                      "community-qr",
                      "community_qr_image_url",
                      e.target.files?.[0] ?? null
                    )
                  }
                />
              </label>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="set-comm-title">Community Heading</Label>
            <Input
              id="set-comm-title"
              value={form.community_title}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, community_title: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="set-wa-msg">Default WhatsApp Intro</Label>
            <Input
              id="set-wa-msg"
              value={form.whatsapp_default_message}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  whatsapp_default_message: e.target.value,
                }))
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base text-foreground">
            Homepage Announcement Banner
          </CardTitle>
          <CardDescription>
            Display a crisp notification bar at the top of the storefront.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
            <input
              type="checkbox"
              checked={form.announcement_enabled}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  announcement_enabled: e.target.checked,
                }))
              }
            />
            <span>Enable announcement banner</span>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="set-ann-text">Announcement Text</Label>
              <Input
                id="set-ann-text"
                value={form.announcement_text}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    announcement_text: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="set-ann-link">Announcement Link</Label>
              <Input
                id="set-ann-link"
                value={form.announcement_link}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    announcement_link: e.target.value,
                  }))
                }
                placeholder="/marketplace"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={saving}>
          <Save className="size-4" />
          <span>{saving ? "Saving Settings..." : "Save Website Settings"}</span>
        </Button>
      </div>
    </form>
  );
}
