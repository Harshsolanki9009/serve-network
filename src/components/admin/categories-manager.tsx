"use client";

import { useState } from "react";
import { Edit3, FolderTree, Plus, Trash2 } from "lucide-react";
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
import { EmptyState } from "@/components/ui/state-feedback";
import { Textarea } from "@/components/ui/textarea";
import type { Category } from "@/types/marketplace";

interface CategoriesManagerProps {
  initialCategories: Category[];
}

interface CategoryFormState {
  id?: string;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
  is_active: boolean;
}

const EMPTY_CATEGORY: CategoryFormState = {
  name: "",
  slug: "",
  description: "",
  sort_order: 0,
  is_active: true,
};

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function CategoriesManager({
  initialCategories,
}: CategoriesManagerProps) {
  const { notify } = useAdminToast();
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<CategoryFormState>(EMPTY_CATEGORY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  function openCreate() {
    setForm(EMPTY_CATEGORY);
    setDialogOpen(true);
  }

  function openEdit(cat: Category) {
    setForm({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description ?? "",
      sort_order: cat.sort_order,
      is_active: cat.is_active,
    });
    setDialogOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = Boolean(form.id);
      const res = await fetch(
        isEdit ? `/api/admin/categories/${form.id}` : "/api/admin/categories",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name,
            slug: form.slug,
            description: form.description,
            sort_order: Number(form.sort_order) || 0,
            is_active: form.is_active,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.category) {
        notify({
          tone: "error",
          title: "Save failed",
          description: data.error,
        });
        return;
      }
      const saved = data.category as Category;
      setCategories((prev) =>
        isEdit
          ? prev.map((c) => (c.id === saved.id ? saved : c))
          : [...prev, saved]
      );
      setDialogOpen(false);
      notify({
        tone: "success",
        title: isEdit ? "Category updated" : "Category created",
      });
    } catch {
      notify({ tone: "error", title: "Network error" });
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(cat: Category) {
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !cat.is_active }),
      });
      const data = await res.json();
      if (!res.ok || !data.category) {
        notify({ tone: "error", title: "Update failed", description: data.error });
        return;
      }
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? (data.category as Category) : c))
      );
      notify({ tone: "success", title: "Category status updated" });
    } catch {
      notify({ tone: "error", title: "Network error" });
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/categories/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        notify({
          tone: "error",
          title: "Cannot delete category",
          description: data.error,
        });
        return;
      }
      setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      setDeleteTarget(null);
      notify({ tone: "success", title: "Category deleted" });
    } catch {
      notify({ tone: "error", title: "Network error" });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          <span>New Category</span>
        </Button>
      </div>

      {categories.length === 0 ? (
        <EmptyState
          icon={<FolderTree className="size-5" />}
          title="No categories yet"
          description="Create marketplace categories to organize products and filters."
          action={
            <Button variant="outline" size="sm" onClick={openCreate}>
              Create Category
            </Button>
          }
        />
      ) : (
        <div className="clay-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-secondary/60 text-xs text-muted-foreground">
                <th className="p-4 font-semibold">Name</th>
                <th className="p-4 font-semibold">Slug</th>
                <th className="p-4 font-semibold">Description</th>
                <th className="p-4 font-semibold">Order</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {categories.map((cat) => (
                <tr key={cat.id} className="transition-colors hover:bg-surface-secondary/45">
                  <td className="p-4 font-semibold text-foreground">{cat.name}</td>
                  <td className="p-4 font-mono text-xs text-muted-foreground">
                    {cat.slug}
                  </td>
                  <td className="max-w-xs truncate p-4 text-xs text-muted-foreground">
                    {cat.description || "—"}
                  </td>
                  <td className="p-4 font-mono text-xs text-foreground">
                    {cat.sort_order}
                  </td>
                  <td className="p-4">
                    <Button
                      variant={cat.is_active ? "default" : "outline"}
                      size="xs"
                      onClick={() => void toggleActive(cat)}
                    >
                      {cat.is_active ? "Active" : "Inactive"}
                    </Button>
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => openEdit(cat)}
                        aria-label={`Edit ${cat.name}`}
                      >
                        <Edit3 className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setDeleteTarget(cat)}
                        aria-label={`Delete ${cat.name}`}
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {form.id ? "Edit Category" : "Create Category"}
            </DialogTitle>
            <DialogDescription>
              Organize marketplace listings with clean slugs and descriptions.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cat-name">Category Name *</Label>
              <Input
                id="cat-name"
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
              <Label htmlFor="cat-slug">Slug *</Label>
              <Input
                id="cat-slug"
                required
                value={form.slug}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, slug: toSlug(e.target.value) }))
                }
                className="font-mono"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cat-desc">Description</Label>
              <Textarea
                id="cat-desc"
                rows={2}
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="cat-sort">Sort Order</Label>
                <Input
                  id="cat-sort"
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
              <div className="flex items-end pb-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        is_active: e.target.checked,
                      }))
                    }
                  />
                  <span>Active on Storefront</span>
                </label>
              </div>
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
                {saving ? "Saving..." : form.id ? "Save Changes" : "Create"}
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
        title="Delete Category"
        description={`Delete "${deleteTarget?.name ?? ""}"? Categories that still contain products are protected and must be reassigned or deactivated first.`}
        confirmLabel="Delete Category"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
