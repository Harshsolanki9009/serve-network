"use client";

import { useMemo, useState } from "react";
import { Edit3, Layers, Plus, Trash2 } from "lucide-react";
import { useAdminToast } from "@/components/admin/admin-toast";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { formatCurrency } from "@/lib/format";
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
import type { AvailabilityStatus, Plan, Product } from "@/types/marketplace";

type PlanWithProduct = Plan & {
  product?: Pick<Product, "id" | "name" | "slug"> | null;
};

interface PlansManagerProps {
  initialPlans: PlanWithProduct[];
  products: Pick<Product, "id" | "name" | "slug">[];
}

interface PlanFormState {
  id?: string;
  product_id: string;
  name: string;
  duration_label: string;
  price: string;
  compare_at_price: string;
  currency: string;
  availability_status: AvailabilityStatus;
  is_student_eligible: boolean;
  is_active: boolean;
  sort_order: number;
  notes: string;
}

export function PlansManager({ initialPlans, products }: PlansManagerProps) {
  const { notify } = useAdminToast();
  const [plans, setPlans] = useState<PlanWithProduct[]>(initialPlans);
  const [productFilter, setProductFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PlanWithProduct | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState<PlanFormState>({
    product_id: products[0]?.id ?? "",
    name: "",
    duration_label: "",
    price: "",
    compare_at_price: "",
    currency: "INR",
    availability_status: "available",
    is_student_eligible: false,
    is_active: true,
    sort_order: 0,
    notes: "",
  });

  const filtered = useMemo(() => {
    if (productFilter === "all") return plans;
    return plans.filter((p) => p.product_id === productFilter);
  }, [plans, productFilter]);

  function openCreate() {
    setForm({
      product_id: productFilter !== "all" ? productFilter : products[0]?.id ?? "",
      name: "",
      duration_label: "",
      price: "",
      compare_at_price: "",
      currency: "INR",
      availability_status: "available",
      is_student_eligible: false,
      is_active: true,
      sort_order: 0,
      notes: "",
    });
    setDialogOpen(true);
  }

  function openEdit(plan: PlanWithProduct) {
    setForm({
      id: plan.id,
      product_id: plan.product_id,
      name: plan.name,
      duration_label: plan.duration_label,
      price: String(plan.price),
      compare_at_price:
        plan.compare_at_price !== null && plan.compare_at_price !== undefined
          ? String(plan.compare_at_price)
          : "",
      currency: plan.currency,
      availability_status: plan.availability_status,
      is_student_eligible: plan.is_student_eligible,
      is_active: plan.is_active,
      sort_order: plan.sort_order,
      notes: plan.notes ?? "",
    });
    setDialogOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const priceNum = Number(form.price);
      const compareNum = form.compare_at_price.trim()
        ? Number(form.compare_at_price)
        : null;

      const isEdit = Boolean(form.id);
      const res = await fetch(
        isEdit ? `/api/admin/plans/${form.id}` : "/api/admin/plans",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            product_id: form.product_id,
            name: form.name,
            duration_label: form.duration_label,
            price: priceNum,
            compare_at_price: compareNum,
            currency: form.currency,
            availability_status: form.availability_status,
            is_student_eligible: form.is_student_eligible,
            is_active: form.is_active,
            sort_order: Number(form.sort_order) || 0,
            notes: form.notes,
          }),
        }
      );

      const data = await res.json();
      if (!res.ok || !data.plan) {
        notify({
          tone: "error",
          title: "Save failed",
          description: data.error,
        });
        return;
      }

      const saved = data.plan as PlanWithProduct;
      setPlans((prev) =>
        isEdit
          ? prev.map((p) => (p.id === saved.id ? saved : p))
          : [...prev, saved]
      );
      setDialogOpen(false);
      notify({
        tone: "success",
        title: isEdit ? "Plan updated" : "Plan created",
      });
    } catch {
      notify({ tone: "error", title: "Network error" });
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(plan: PlanWithProduct) {
    try {
      const res = await fetch(`/api/admin/plans/${plan.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !plan.is_active }),
      });
      const data = await res.json();
      if (!res.ok || !data.plan) {
        notify({ tone: "error", title: "Update failed", description: data.error });
        return;
      }
      setPlans((prev) =>
        prev.map((p) => (p.id === plan.id ? (data.plan as PlanWithProduct) : p))
      );
      notify({ tone: "success", title: "Plan status updated" });
    } catch {
      notify({ tone: "error", title: "Network error" });
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/plans/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        notify({
          tone: "error",
          title: "Cannot delete plan",
          description: data.error,
        });
        return;
      }
      setPlans((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
      notify({ tone: "success", title: "Plan deleted" });
    } catch {
      notify({ tone: "error", title: "Network error" });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="w-full max-w-xs">
          <Select value={productFilter} onValueChange={setProductFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by product" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All products</SelectItem>
              {products.map((product) => (
                <SelectItem key={product.id} value={product.id}>
                  {product.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={openCreate} disabled={products.length === 0}>
          <Plus className="size-4" />
          <span>New Plan</span>
        </Button>
      </div>

      {products.length === 0 ? (
        <EmptyState
          icon={<Layers className="size-5" />}
          title="Create a product first"
          description="Subscription plans belong to a product. Create at least one product before adding plans."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Layers className="size-5" />}
          title="No plans found"
          description="Add a pricing tier and duration for your selected product."
          action={
            <Button variant="outline" size="sm" onClick={openCreate}>
              Create Plan
            </Button>
          }
        />
      ) : (
        <div className="clay-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-secondary/60 text-xs text-muted-foreground">
                <th className="p-4 font-semibold">Product</th>
                <th className="p-4 font-semibold">Plan &amp; Duration</th>
                <th className="p-4 font-semibold">Selling Price</th>
                <th className="p-4 font-semibold">Availability</th>
                <th className="p-4 font-semibold">Active</th>
                <th className="p-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((plan) => (
                <tr key={plan.id} className="transition-colors hover:bg-surface-secondary/45">
                  <td className="p-4 font-medium text-foreground">
                    {plan.product?.name ?? "Unknown"}
                  </td>
                  <td className="p-4">
                    <p className="font-semibold text-foreground">{plan.name}</p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {plan.duration_label}
                    </p>
                  </td>
                  <td className="p-4 font-mono">
                    <span className="font-bold text-foreground">
                      {formatCurrency(plan.price, plan.currency)}
                    </span>
                    {plan.compare_at_price ? (
                      <span className="ml-2 text-xs text-subtle-foreground line-through">
                        {formatCurrency(plan.compare_at_price, plan.currency)}
                      </span>
                    ) : null}
                  </td>
                  <td className="p-4">
                    <AvailabilityBadge status={plan.availability_status} />
                  </td>
                  <td className="p-4">
                    <Button
                      variant={plan.is_active ? "default" : "outline"}
                      size="xs"
                      onClick={() => void toggleActive(plan)}
                    >
                      {plan.is_active ? "Active" : "Inactive"}
                    </Button>
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => openEdit(plan)}
                        aria-label={`Edit ${plan.name}`}
                      >
                        <Edit3 className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setDeleteTarget(plan)}
                        aria-label={`Delete ${plan.name}`}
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
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {form.id ? "Edit Subscription Plan" : "Create Subscription Plan"}
            </DialogTitle>
            <DialogDescription>
              Set genuine pricing and availability. Comparison price is optional
              and must exceed the selling price.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="plan-product">Product *</Label>
              <Select
                value={form.product_id}
                onValueChange={(value) =>
                  setForm((prev) => ({ ...prev, product_id: value }))
                }
              >
                <SelectTrigger id="plan-product" className="w-full">
                  <SelectValue placeholder="Select product" />
                </SelectTrigger>
                <SelectContent>
                  {products.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="plan-name">Plan Name *</Label>
                <Input
                  id="plan-name"
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="e.g. Pro Monthly"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="plan-duration">Duration *</Label>
                <Input
                  id="plan-duration"
                  required
                  value={form.duration_label}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      duration_label: e.target.value,
                    }))
                  }
                  placeholder="e.g. 1 Month, 12 Months"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="plan-price">Selling Price *</Label>
                <Input
                  id="plan-price"
                  type="number"
                  step="0.01"
                  min={0}
                  required
                  value={form.price}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, price: e.target.value }))
                  }
                  className="font-mono"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="plan-compare">Comparison Price</Label>
                <Input
                  id="plan-compare"
                  type="number"
                  step="0.01"
                  min={0}
                  value={form.compare_at_price}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      compare_at_price: e.target.value,
                    }))
                  }
                  placeholder="Optional"
                  className="font-mono"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="plan-currency">Currency *</Label>
                <Input
                  id="plan-currency"
                  maxLength={3}
                  required
                  value={form.currency}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      currency: e.target.value.toUpperCase(),
                    }))
                  }
                  className="font-mono"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="plan-avail">Availability</Label>
                <Select
                  value={form.availability_status}
                  onValueChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      availability_status: value as AvailabilityStatus,
                    }))
                  }
                >
                  <SelectTrigger id="plan-avail" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="limited">Limited Slots</SelectItem>
                    <SelectItem value="unavailable">Unavailable</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="plan-sort">Sort Order</Label>
                <Input
                  id="plan-sort"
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

            <div className="space-y-2">
              <Label htmlFor="plan-notes">Notes</Label>
              <Input
                id="plan-notes"
                value={form.notes}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, notes: e.target.value }))
                }
                placeholder="Optional plan delivery note"
              />
            </div>

            <div className="clay-inset flex flex-wrap gap-5 p-3.5 text-xs font-medium text-foreground">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, is_active: e.target.checked }))
                  }
                />
                <span>Plan Active</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_student_eligible}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      is_student_eligible: e.target.checked,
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
                {saving ? "Saving..." : form.id ? "Save Changes" : "Create Plan"}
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
        title="Delete Plan"
        description={`Delete "${deleteTarget?.name ?? ""}"? Plans referenced by historical order items are protected and must be deactivated instead.`}
        confirmLabel="Delete Plan"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
