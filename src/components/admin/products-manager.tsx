"use client";

import { useMemo, useState } from "react";
import { Edit3, Package, Plus, Search, Trash2, Upload } from "lucide-react";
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
import { AvailabilityBadge } from "@/components/ui/status-badge";
import { Textarea } from "@/components/ui/textarea";
import type {
  AvailabilityStatus,
  Category,
  Product,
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
  is_student_offer: boolean;
  offer_label: string;
  authorization_note: string;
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
  is_student_offer: false,
  offer_label: "",
  authorization_note: "",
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
  const [uploadingImage, setUploadingImage] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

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
      is_student_offer: product.is_student_offer,
      offer_label: product.offer_label ?? "",
      authorization_note: product.authorization_note ?? "",
      is_published: product.is_published,
      sort_order: product.sort_order,
    });
    setDialogOpen(true);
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
        is_student_offer: form.is_student_offer,
        offer_label: form.offer_label,
        authorization_note: form.authorization_note,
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
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          <span>New Product</span>
        </Button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Package className="size-5" />}
          title="No products found"
          description="Create a subscription product or clear your search filter."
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
                <th className="p-4 font-semibold">Published</th>
                <th className="p-4 font-semibold">Featured</th>
                <th className="p-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((product) => (
                <tr key={product.id} className="transition-colors hover:bg-surface-secondary/45">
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
                        <p className="font-semibold text-foreground">{product.name}</p>
                        <p className="font-mono text-xs text-subtle-foreground">
                          /{product.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-muted-foreground">
                    {product.category?.name ?? "Uncategorized"}
                  </td>
                  <td className="p-4">
                    <AvailabilityBadge status={product.availability_status} />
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
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {form.id ? "Edit Product" : "Create Product"}
            </DialogTitle>
            <DialogDescription>
              Manage authorized product metadata, status, and image assets.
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
              <Label htmlFor="prod-desc">Full Description *</Label>
              <Textarea
                id="prod-desc"
                required
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="prod-logo">Product Image URL</Label>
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
                <Label htmlFor="prod-offer-label">Offer Badge Label</Label>
                <Input
                  id="prod-offer-label"
                  value={form.offer_label}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, offer_label: e.target.value }))
                  }
                  placeholder="e.g. Verified Plan, Seasonal Deal"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="prod-auth-note">Authorization / Fulfillment Note</Label>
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
                <span>Published on Marketplace</span>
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
                  checked={form.is_student_offer}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      is_student_offer: e.target.checked,
                    }))
                  }
                />
                <span>Promotional Student Tier</span>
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
