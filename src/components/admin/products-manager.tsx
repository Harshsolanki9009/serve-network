"use client";

import { useMemo, useState } from "react";
import {
  Edit3,
  ExternalLink,
  Package,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { useAdminToast } from "@/components/admin/admin-toast";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/ui/state-feedback";
import {
  AvailabilityBadge,
  DraftStatusBadge,
} from "@/components/ui/status-badge";
import { Textarea } from "@/components/ui/textarea";
import type {
  AvailabilityStatus,
  Category,
  Product,
  ProductExternalLink,
} from "@/types/marketplace";

interface ProductsManagerProps {
  initialProducts: Product[];
  categories: Category[];
}

interface ProductFormState {
  id?: string;
  category_id: string;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  logo_url: string;
  availability_status: AvailabilityStatus;
  is_featured: boolean;
  is_best_seller: boolean;
  popularity_score: number;
  is_student_offer: boolean;
  offer_label: string;
  authorization_note: string;
  activation_method: string;
  activation_instructions: string;
  warranty_info: string;
  important_notes: string;
  external_links: ProductExternalLink[];
  is_published: boolean;
  sort_order: number;
}

const EMPTY_FORM: ProductFormState = {
  category_id: "none",
  name: "",
  slug: "",
  short_description: "",
  description: "",
  logo_url: "",
  availability_status: "available",
  is_featured: false,
  is_best_seller: false,
  popularity_score: 0,
  is_student_offer: false,
  offer_label: "",
  authorization_note: "",
  activation_method: "",
  activation_instructions: "",
  warranty_info: "",
  important_notes: "",
  external_links: [],
  is_published: false,
  sort_order: 0,
};

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ProductsManager({
  initialProducts,
  categories,
}: ProductsManagerProps) {
  const { notify } = useAdminToast();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Draft external link input state
  const [newLinkTitle, setNewLinkTitle] = useState("");
  const [newLinkUrl, setNewLinkUrl] = useState("");
  const [newLinkKind, setNewLinkKind] =
    useState<NonNullable<ProductExternalLink["kind"]>>("reference");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.category?.name ?? "").toLowerCase().includes(q)
    );
  }, [products, search]);

  function openCreate() {
    setForm(EMPTY_FORM);
    setNewLinkTitle("");
    setNewLinkUrl("");
    setNewLinkKind("reference");
    setDialogOpen(true);
  }

  function openEdit(product: Product) {
    setForm({
      id: product.id,
      category_id: product.category_id ?? "none",
      name: product.name,
      slug: product.slug,
      short_description: product.short_description,
      description: product.description,
      logo_url: product.logo_url ?? "",
      availability_status: product.availability_status,
      is_featured: product.is_featured,
      is_best_seller: Boolean(product.is_best_seller),
      popularity_score: product.popularity_score ?? 0,
      is_student_offer: product.is_student_offer,
      offer_label: product.offer_label ?? "",
      authorization_note: product.authorization_note ?? "",
      activation_method: product.activation_method ?? "",
      activation_instructions: product.activation_instructions ?? "",
      warranty_info: product.warranty_info ?? "",
      important_notes: product.important_notes ?? "",
      external_links: Array.isArray(product.external_links)
        ? product.external_links
        : [],
      is_published: product.is_published,
      sort_order: product.sort_order,
    });
    setNewLinkTitle("");
    setNewLinkUrl("");
    setNewLinkKind("reference");
    setDialogOpen(true);
  }

  function appendDescriptionSnippet(snippet: string) {
    setForm((prev) => ({
      ...prev,
      description: prev.description
        ? `${prev.description}\n${snippet}`
        : snippet,
    }));
  }

  function addExternalLink() {
    const title = newLinkTitle.trim();
    const url = newLinkUrl.trim();
    if (!title || !url) return;
    if (!/^https?:\/\//i.test(url)) {
      notify({
        tone: "error",
        title: "Invalid URL",
        description: "External link URL must start with https:// or http://",
      });
      return;
    }
    setForm((prev) => ({
      ...prev,
      external_links: [
        ...prev.external_links,
        { title, url, kind: newLinkKind },
      ],
    }));
    setNewLinkTitle("");
    setNewLinkUrl("");
    setNewLinkKind("reference");
  }

  function removeExternalLink(index: number) {
    setForm((prev) => ({
      ...prev,
      external_links: prev.external_links.filter((_, idx) => idx !== index),
    }));
  }

  async function handleSeedInitialDrafts() {
    setSeeding(true);
    try {
      const res = await fetch("/api/admin/products/seed-drafts", {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        notify({
          tone: "error",
          title: "Draft import failed",
          description: data.error || "Check Supabase schema migration 0004.",
        });
        return;
      }
      notify({
        tone: "success",
        title: "Initial draft catalogue imported",
        description: `Created ${data.createdCount} unpublished draft items (${data.skippedCount} already existed). Reloading...`,
      });
      window.location.reload();
    } catch {
      notify({ tone: "error", title: "Network error during import" });
    } finally {
      setSeeding(false);
    }
  }

  async function handleImageUpload(file: File | null) {
    if (!file) return;
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("folder", "product-logos");
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.publicUrl) {
        notify({
          tone: "error",
          title: "Image upload failed",
          description: data.error || "Unable to upload product logo.",
        });
        return;
      }
      setForm((prev) => ({ ...prev, logo_url: data.publicUrl }));
      notify({ tone: "success", title: "Product image uploaded" });
    } catch {
      notify({
        tone: "error",
        title: "Upload error",
        description: "Network failure while uploading image.",
      });
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        category_id: form.category_id === "none" ? null : form.category_id,
        name: form.name,
        slug: form.slug,
        short_description: form.short_description,
        description: form.description,
        logo_url: form.logo_url,
        availability_status: form.availability_status,
        is_featured: form.is_featured,
        is_best_seller: form.is_best_seller,
        popularity_score: Number(form.popularity_score) || 0,
        is_student_offer: form.is_student_offer,
        offer_label: form.offer_label,
        authorization_note: form.authorization_note,
        activation_method: form.activation_method,
        activation_instructions: form.activation_instructions,
        warranty_info: form.warranty_info,
        important_notes: form.important_notes,
        external_links: form.external_links,
        is_published: form.is_published,
        sort_order: Number(form.sort_order) || 0,
      };

      const isEdit = Boolean(form.id);
      const res = await fetch(
        isEdit ? `/api/admin/products/${form.id}` : "/api/admin/products",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.product) {
        notify({
          tone: "error",
          title: "Save failed",
          description: data.error || "Check all product fields.",
        });
        return;
      }

      const saved = data.product as Product;
      setProducts((prev) =>
        isEdit
          ? prev.map((p) => (p.id === saved.id ? saved : p))
          : [saved, ...prev]
      );
      setDialogOpen(false);
      notify({
        tone: "success",
        title: isEdit ? "Product updated" : "Product created",
        description: saved.name,
      });
    } catch {
      notify({
        tone: "error",
        title: "Network error",
        description: "Unable to save product.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function quickPatch(product: Product, patch: Partial<Product>) {
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok || !data.product) {
        notify({
          tone: "error",
          title: "Update failed",
          description: data.error,
        });
        return;
      }
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? (data.product as Product) : p))
      );
      notify({ tone: "success", title: "Product updated" });
    } catch {
      notify({ tone: "error", title: "Network error" });
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        notify({
          tone: "error",
          title: "Cannot delete product",
          description: data.error,
        });
        return;
      }
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
      notify({ tone: "success", title: "Product deleted" });
    } catch {
      notify({ tone: "error", title: "Network error" });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-subtle-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name, slug, or category..."
            className="pl-10"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={seeding}
            onClick={() => void handleSeedInitialDrafts()}
          >
            <Sparkles className="size-4 text-primary" />
            <span>
              {seeding ? "Importing Drafts..." : "Import 35 Initial Drafts"}
            </span>
          </Button>
          <Button onClick={openCreate}>
            <Plus className="size-4" />
            <span>New Product</span>
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Package className="size-5" />}
          title="No products found"
          description="Create a product or click 'Import 35 Initial Drafts' to load the client's unpublished draft catalogue for verification."
          action={
            <Button variant="outline" size="sm" onClick={openCreate}>
              Create Product
            </Button>
          }
        />
      ) : (
        <div className="clay-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-secondary/60 text-xs text-muted-foreground">
                <th className="p-4 font-semibold">Product</th>
                <th className="p-4 font-semibold">Category</th>
                <th className="p-4 font-semibold">Availability</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Featured</th>
                <th className="p-4 font-semibold">Best Seller</th>
                <th className="p-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((product) => (
                <tr
                  key={product.id}
                  className="transition-colors hover:bg-surface-secondary/45"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      {product.logo_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.logo_url}
                          alt={product.name}
                          className="size-9 rounded-xl border border-border bg-white object-contain p-1 shadow-xs"
                        />
                      ) : (
                        <div className="flex size-9 items-center justify-center rounded-xl border border-border bg-surface-secondary text-primary">
                          <Package className="size-4" />
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-foreground">
                          {product.name}
                        </p>
                        <p className="font-mono text-xs text-subtle-foreground">
                          /{product.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-xs text-muted-foreground">
                    {product.category?.name ?? "Uncategorized"}
                  </td>
                  <td className="p-4">
                    {product.is_published ? (
                      <AvailabilityBadge status={product.availability_status} />
                    ) : (
                      <div className="flex flex-col items-start gap-1">
                        <DraftStatusBadge mode="draft" />
                        <span className="text-[11px] text-subtle-foreground">
                          Preset when published: {product.availability_status}
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="p-4">
                    <Button
                      variant={product.is_published ? "default" : "outline"}
                      size="xs"
                      onClick={() =>
                        void quickPatch(product, {
                          is_published: !product.is_published,
                        })
                      }
                    >
                      {product.is_published ? "Published" : "Draft"}
                    </Button>
                  </td>
                  <td className="p-4">
                    <Button
                      variant={product.is_featured ? "secondary" : "outline"}
                      size="xs"
                      onClick={() =>
                        void quickPatch(product, {
                          is_featured: !product.is_featured,
                        })
                      }
                    >
                      {product.is_featured ? "Featured" : "Standard"}
                    </Button>
                  </td>
                  <td className="p-4">
                    <Button
                      variant={product.is_best_seller ? "secondary" : "outline"}
                      size="xs"
                      onClick={() =>
                        void quickPatch(product, {
                          is_best_seller: !product.is_best_seller,
                        })
                      }
                    >
                      {product.is_best_seller ? "Best Seller" : "Regular"}
                    </Button>
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => openEdit(product)}
                        aria-label={`Edit ${product.name}`}
                      >
                        <Edit3 className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setDeleteTarget(product)}
                        aria-label={`Delete ${product.name}`}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Modal */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {form.id ? "Edit Product" : "Create Product"}
            </DialogTitle>
            <DialogDescription>
              Manage rich description formatting, activation &amp; warranty
              terms, external reference links, and publication status.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="prod-name">Product Name *</Label>
                <Input
                  id="prod-name"
                  required
                  value={form.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      name,
                      slug: prev.id ? prev.slug : toSlug(name),
                    }));
                  }}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="prod-slug">Slug *</Label>
                <Input
                  id="prod-slug"
                  required
                  value={form.slug}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, slug: toSlug(e.target.value) }))
                  }
                  className="font-mono"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="prod-cat">Category</Label>
                <Select
                  value={form.category_id}
                  onValueChange={(value) =>
                    setForm((prev) => ({ ...prev, category_id: value }))
                  }
                >
                  <SelectTrigger id="prod-cat" className="w-full">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Uncategorized</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="prod-status">Availability Status</Label>
                <Select
                  value={form.availability_status}
                  onValueChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      availability_status: value as AvailabilityStatus,
                    }))
                  }
                >
                  <SelectTrigger id="prod-status" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="limited">Limited Slots</SelectItem>
                    <SelectItem value="unavailable">Unavailable</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="prod-short">Short Description *</Label>
              <Input
                id="prod-short"
                required
                value={form.short_description}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    short_description: e.target.value,
                  }))
                }
              />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label htmlFor="prod-desc">
                  Rich Description (Headings, Bold, Bullets, Inline Links) *
                </Label>
                <div className="flex flex-wrap gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => appendDescriptionSnippet("## Section Heading")}
                  >
                    + Heading
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => appendDescriptionSnippet("- Bullet feature item")}
                  >
                    + Bullet
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() =>
                      appendDescriptionSnippet("**Bold Note:** Details here")
                    }
                  >
                    + Bold
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() =>
                      appendDescriptionSnippet("[Guide Title](https://example.com)")
                    }
                  >
                    + Inline Link
                  </Button>
                </div>
              </div>
              <Textarea
                id="prod-desc"
                required
                rows={4}
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="- Feature bullet 1&#10;**Important:** Add markdown bullets, bold labels, or [Link](https://...)"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="prod-act-method">Activation Method</Label>
                <Input
                  id="prod-act-method"
                  value={form.activation_method}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      activation_method: e.target.value,
                    }))
                  }
                  placeholder="e.g. Email Invite, Full Mail Access, Activation Guide"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="prod-warranty">Warranty Information</Label>
                <Input
                  id="prod-warranty"
                  value={form.warranty_info}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, warranty_info: e.target.value }))
                  }
                  placeholder="e.g. Full duration replacement warranty, No Warranty"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="prod-act-inst">Activation Instructions</Label>
                <Textarea
                  id="prod-act-inst"
                  rows={2}
                  value={form.activation_instructions}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      activation_instructions: e.target.value,
                    }))
                  }
                  placeholder="- Step 1...&#10;- Step 2..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="prod-imp-notes">Important Notes</Label>
                <Textarea
                  id="prod-imp-notes"
                  rows={2}
                  value={form.important_notes}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      important_notes: e.target.value,
                    }))
                  }
                  placeholder="e.g. Card Required, device limits, etc."
                />
              </div>
            </div>

            {/* External Links CRUD */}
            <div className="clay-inset space-y-3 p-4">
              <div>
                <p className="text-xs font-bold text-foreground">
                  External Reference &amp; Tutorial Links
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Add multiple external URLs with custom link titles displayed on
                  the product page.
                </p>
              </div>

              {form.external_links.length > 0 ? (
                <ul className="space-y-2">
                  {form.external_links.map((link, idx) => (
                    <li
                      key={`${link.url}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border bg-white px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                          {link.title}{" "}
                          <span className="font-mono text-[10px] text-primary uppercase">
                            [{link.kind ?? "reference"}]
                          </span>
                        </p>
                        <p className="truncate font-mono text-[11px] text-muted-foreground">
                          {link.url}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => removeExternalLink(idx)}
                        aria-label={`Remove link ${link.title}`}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : null}

              <div className="grid gap-2 sm:grid-cols-12">
                <Input
                  value={newLinkTitle}
                  onChange={(e) => setNewLinkTitle(e.target.value)}
                  placeholder="Link title (e.g. Setup Guide)"
                  className="bg-white sm:col-span-4"
                />
                <Input
                  value={newLinkUrl}
                  onChange={(e) => setNewLinkUrl(e.target.value)}
                  placeholder="https://..."
                  className="bg-white sm:col-span-5"
                />
                <Select
                  value={newLinkKind}
                  onValueChange={(v) =>
                    setNewLinkKind(v as NonNullable<ProductExternalLink["kind"]>)
                  }
                >
                  <SelectTrigger className="w-full bg-white sm:col-span-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="reference">Reference</SelectItem>
                    <SelectItem value="tutorial">Tutorial</SelectItem>
                    <SelectItem value="product">Product</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addExternalLink}
                  className="bg-white sm:col-span-1"
                  aria-label="Add external link"
                >
                  <ExternalLink className="size-3.5" />
                </Button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="prod-logo">Product Image / Logo URL</Label>
                <Input
                  id="prod-logo"
                  value={form.logo_url}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, logo_url: e.target.value }))
                  }
                  placeholder="https://... or upload below"
                />
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-surface-secondary px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40">
                  <Upload className="size-3.5 text-primary" />
                  <span>{uploadingImage ? "Uploading..." : "Upload Logo"}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    disabled={uploadingImage}
                    onChange={(e) =>
                      void handleImageUpload(e.target.files?.[0] ?? null)
                    }
                  />
                </label>
              </div>

              <div className="space-y-2">
                <Label htmlFor="prod-offer-label">Badge / Offer Label</Label>
                <Input
                  id="prod-offer-label"
                  value={form.offer_label}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, offer_label: e.target.value }))
                  }
                  placeholder="e.g. Card Required, Full Mail Access"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="prod-auth-note">Licensing Note</Label>
                <Input
                  id="prod-auth-note"
                  value={form.authorization_note}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      authorization_note: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="prod-pop">Popularity Score</Label>
                <Input
                  id="prod-pop"
                  type="number"
                  min={0}
                  value={form.popularity_score}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      popularity_score: Number(e.target.value) || 0,
                    }))
                  }
                  className="font-mono"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="prod-sort">Sort Order</Label>
                <Input
                  id="prod-sort"
                  type="number"
                  min={0}
                  value={form.sort_order}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      sort_order: Number(e.target.value) || 0,
                    }))
                  }
                  className="font-mono"
                />
              </div>
            </div>

            <div className="clay-inset flex flex-wrap gap-5 p-3.5 text-xs font-medium text-foreground">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, is_published: e.target.checked }))
                  }
                />
                <span>Active / Published on Marketplace</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, is_featured: e.target.checked }))
                  }
                />
                <span>Featured Product</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_best_seller}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      is_best_seller: e.target.checked,
                    }))
                  }
                />
                <span>Best Seller</span>
              </label>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : form.id
                    ? "Save Changes"
                    : "Create Product"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete Product"
        description={`Delete "${deleteTarget?.name ?? ""}"? Products referenced by existing customer orders are protected from deletion and must be unpublished instead.`}
        confirmLabel="Delete Product"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
