"use client";

import { useState } from "react";
import { Save, Upload } from "lucide-react";
import {
  DEFAULT_COMMUNITY_INVITE_URL,
  DEFAULT_COMMUNITY_QR_IMAGE,
  DEFAULT_SUPPORT_EMAIL,
  DEFAULT_WHATSAPP_SUPPORT_CHAT_URL,
  DEFAULT_WHATSAPP_SUPPORT_QR_IMAGE,
  HERO_HEADING,
  HERO_SUPPORTING_TEXT,
  SITE_NAME,
  SITE_TAGLINE,
} from "@/lib/constants";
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
    business_name: initialSettings?.business_name ?? SITE_NAME,
    tagline: initialSettings?.tagline ?? SITE_TAGLINE,
    homepage_banner_title:
      initialSettings?.homepage_banner_title ?? HERO_HEADING,
    homepage_banner_subtitle:
      initialSettings?.homepage_banner_subtitle ?? HERO_SUPPORTING_TEXT,
    upi_id: initialSettings?.upi_id ?? "",
    upi_payee_name: initialSettings?.upi_payee_name ?? "",
    upi_qr_image_url: initialSettings?.upi_qr_image_url ?? "",
    upi_instructions: initialSettings?.upi_instructions ?? "",
    whatsapp_number: initialSettings?.whatsapp_number ?? "",
    whatsapp_chat_url:
      initialSettings?.whatsapp_chat_url ?? DEFAULT_WHATSAPP_SUPPORT_CHAT_URL,
    whatsapp_support_qr_url:
      initialSettings?.whatsapp_support_qr_url ??
      DEFAULT_WHATSAPP_SUPPORT_QR_IMAGE,
    whatsapp_default_message: initialSettings?.whatsapp_default_message ?? "",
    community_invite_url:
      initialSettings?.community_invite_url ?? DEFAULT_COMMUNITY_INVITE_URL,
    community_qr_image_url:
      initialSettings?.community_qr_image_url ?? DEFAULT_COMMUNITY_QR_IMAGE,
    community_title:
      initialSettings?.community_title ?? "Join Our WhatsApp Community",
    community_description: initialSettings?.community_description ?? "",
    announcement_enabled: initialSettings?.announcement_enabled ?? false,
    announcement_text: initialSettings?.announcement_text ?? "",
    announcement_link: initialSettings?.announcement_link ?? "",
    support_email: initialSettings?.support_email ?? DEFAULT_SUPPORT_EMAIL,
    footer_text: initialSettings?.footer_text ?? "",
  });

  async function uploadQr(
    folder: "upi-qr" | "community-qr" | "support-qr",
    targetField:
      | "upi_qr_image_url"
      | "community_qr_image_url"
      | "whatsapp_support_qr_url",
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
            Business Identity, Homepage Hero Banner &amp; Footer
          </CardTitle>
          <CardDescription>
            Manage brand name, tagline, hero banner headline/subtitle, and footer
            text.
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
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="set-tagline">Brand Tagline</Label>
            <Input
              id="set-tagline"
              value={form.tagline}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, tagline: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="set-banner-title">Homepage Banner Heading</Label>
            <Input
              id="set-banner-title"
              value={form.homepage_banner_title}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  homepage_banner_title: e.target.value,
                }))
              }
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="set-banner-sub">Homepage Banner Subtitle</Label>
            <Textarea
              id="set-banner-sub"
              rows={2}
              value={form.homepage_banner_subtitle}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  homepage_banner_subtitle: e.target.value,
                }))
              }
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="set-footer">Footer Disclosure Text</Label>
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
            WhatsApp Customer Support (Separate from Community)
          </CardTitle>
          <CardDescription>
            Configure direct WhatsApp phone number (for pre-filled Buy Now
            messages), Support Business chat link, Support QR image, and email.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="set-wa">WhatsApp Support Number</Label>
            <Input
              id="set-wa"
              value={form.whatsapp_number}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, whatsapp_number: e.target.value }))
              }
              placeholder="+91 98XXXXXXXX"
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
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="set-wa-chat-url">
              Direct WhatsApp Business Chat Link (Support Fallback)
            </Label>
            <Input
              id="set-wa-chat-url"
              value={form.whatsapp_chat_url}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  whatsapp_chat_url: e.target.value,
                }))
              }
              placeholder="https://wa.me/message/..."
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="set-support-qr">Customer Support QR Image URL</Label>
            <div className="flex flex-wrap gap-2">
              <Input
                id="set-support-qr"
                value={form.whatsapp_support_qr_url}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    whatsapp_support_qr_url: e.target.value,
                  }))
                }
                className="flex-1"
              />
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-surface-secondary px-3.5 py-2 text-xs font-medium text-foreground hover:border-primary/40">
                <Upload className="size-3.5 text-primary" />
                <span>
                  {uploadingField === "whatsapp_support_qr_url"
                    ? "Uploading..."
                    : "Upload Support QR"}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(e) =>
                    void uploadQr(
                      "support-qr",
                      "whatsapp_support_qr_url",
                      e.target.files?.[0] ?? null
                    )
                  }
                />
              </label>
            </div>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="set-wa-msg">Default WhatsApp Support Intro</Label>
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
            WhatsApp Community Group (Separate from Customer Support QR)
          </CardTitle>
          <CardDescription>
            Manage the Join Community invite link and optional community group QR.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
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
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="set-comm-qr">Community Group QR Image URL</Label>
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
                placeholder="https://... or upload dedicated community QR"
                className="flex-1"
              />
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-surface-secondary px-3.5 py-2 text-xs font-medium text-foreground hover:border-primary/40">
                <Upload className="size-3.5 text-primary" />
                <span>
                  {uploadingField === "community_qr_image_url"
                    ? "Uploading..."
                    : "Upload Community QR"}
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
            <Label htmlFor="set-comm-desc">Community Description</Label>
            <Input
              id="set-comm-desc"
              value={form.community_description}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  community_description: e.target.value,
                }))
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
            Displayed after website checkout order creation.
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
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-surface-secondary px-3.5 py-2 text-xs font-medium text-foreground hover:border-primary/40">
                <Upload className="size-3.5 text-primary" />
                <span>
                  {uploadingField === "upi_qr_image_url"
                    ? "Uploading..."
                    : "Upload UPI QR"}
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
            Top Announcement Bar
          </CardTitle>
          <CardDescription>
            Optional storefront notification bar above the navigation header.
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
