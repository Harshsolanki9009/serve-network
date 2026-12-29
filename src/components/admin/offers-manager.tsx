"use client";

import { useState } from "react";
import { Edit3, Percent, Plus, Trash2 } from "lucide-react";
import { useAdminToast } from "@/components/admin/admin-toast";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { isOfferCurrentlyActive } from "@/lib/validators/admin";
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
import { Textarea } from "@/components/ui/textarea";
import type { Offer, Plan, Product } from "@/types/marketplace";

type OfferWithTargets = Offer & {
  product?: Pick<Product, "id" | "name" | "slug"> | null;
  plan?: Pick<Plan, "id" | "name" | "duration_label"> | null;
};

interface OffersManagerProps {
  initialOffers: OfferWithTargets[];
  products: Pick<Product, "id" | "name" | "slug">[];
  plans: Pick<Plan, "id" | "product_id" | "name" | "duration_label">[];
}

interface OfferFormState {
  id?: string;
  product_id: string;
  plan_id: string;
  label: string;
  description: string;
  discount_type: string;
  discount_value: string;
  starts_at: string;
  ends_at: string;
  is_student_offer: boolean;
  is_active: boolean;
}

function toDatetimeLocal(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function getOfferStatusText(offer: Offer): string {
  if (!offer.is_active) return "Inactive";
  const now = Date.now();
  if (offer.starts_at && new Date(offer.starts_at).getTime() > now) {
    return "Scheduled";
  }
  if (offer.ends_at && new Date(offer.ends_at).getTime() <= now) {
    return "Expired";
  }
  return isOfferCurrentlyActive(offer) ? "Active" : "Inactive";
}

export function OffersManager({
  initialOffers,
  products,
  plans,
}: OffersManagerProps) {
  const { notify } = useAdminToast();
  const [offers, setOffers] = useState<OfferWithTargets[]>(initialOffers);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<OfferWithTargets | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState<OfferFormState>({
    product_id: "none",
    plan_id: "none",
    label: "",
    description: "",
    discount_type: "none",
    discount_value: "",
    starts_at: "",
    ends_at: "",
    is_student_offer: false,
    is_active: true,
  });

  const filteredPlans =
    form.product_id === "none"
      ? plans
      : plans.filter((pl) => pl.product_id === form.product_id);

  function openCreate() {
    setForm({
      product_id: "none",
      plan_id: "none",
      label: "",
      description: "",
      discount_type: "none",
      discount_value: "",
      starts_at: "",
      ends_at: "",
      is_student_offer: false,
      is_active: true,
    });
    setDialogOpen(true);
  }

  function openEdit(offer: OfferWithTargets) {
    setForm({
      id: offer.id,
      product_id: offer.product_id ?? "none",
      plan_id: offer.plan_id ?? "none",
      label: offer.label,
      description: offer.description ?? "",
      discount_type: offer.discount_type ?? "none",
      discount_value:
        offer.discount_value !== null && offer.discount_value !== undefined
          ? String(offer.discount_value)
          : "",
      starts_at: toDatetimeLocal(offer.starts_at),
      ends_at: toDatetimeLocal(offer.ends_at),
      is_student_offer: offer.is_student_offer,
      is_active: offer.is_active,
    });
    setDialogOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = Boolean(form.id);
      const payload = {
        product_id: form.product_id === "none" ? null : form.product_id,
        plan_id: form.plan_id === "none" ? null : form.plan_id,
        label: form.label,
        description: form.description,
        discount_type:
          form.discount_type === "none" ? null : form.discount_type,
        discount_value:
          form.discount_type !== "none" && form.discount_value.trim()
            ? Number(form.discount_value)
            : null,
        starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null,
        ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
        is_student_offer: form.is_student_offer,
        is_active: form.is_active,
      };

      const res = await fetch(
        isEdit ? `/api/admin/offers/${form.id}` : "/api/admin/offers",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.offer) {
        notify({ tone: "error", title: "Save failed", description: data.error });
        return;
      }

      const saved = data.offer as OfferWithTargets;
      setOffers((prev) =>
        isEdit
          ? prev.map((o) => (o.id === saved.id ? saved : o))
          : [saved, ...prev]
      );
      setDialogOpen(false);
      notify({
        tone: "success",
        title: isEdit ? "Offer updated" : "Offer created",
      });
    } catch {
      notify({ tone: "error", title: "Network error" });
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(offer: OfferWithTargets) {
    try {
      const res = await fetch(`/api/admin/offers/${offer.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !offer.is_active }),
      });
      const data = await res.json();
      if (!res.ok || !data.offer) {
        notify({ tone: "error", title: "Update failed", description: data.error });
        return;
      }
      setOffers((prev) =>
        prev.map((o) =>
          o.id === offer.id ? (data.offer as OfferWithTargets) : o
        )
      );
      notify({ tone: "success", title: "Offer status updated" });
    } catch {
      notify({ tone: "error", title: "Network error" });
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/offers/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        notify({ tone: "error", title: "Delete failed", description: data.error });
        return;
      }
      setOffers((prev) => prev.filter((o) => o.id !== deleteTarget.id));
      setDeleteTarget(null);
      notify({ tone: "success", title: "Offer deleted" });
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
          <span>New Offer</span>
        </Button>
      </div>

      {offers.length === 0 ? (
        <EmptyState
          icon={<Percent className="size-5" />}
          title="No offers configured"
          description="Create validated promotional or student discount offers linked to products or plans."
          action={
            <Button variant="outline" size="sm" onClick={openCreate}>
              Create Offer
            </Button>
          }
        />
      ) : (
        <div className="clay-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-secondary/60 text-xs text-muted-foreground">
                <th className="p-4 font-semibold">Offer Label</th>
                <th className="p-4 font-semibold">Target</th>
                <th className="p-4 font-semibold">Discount</th>
                <th className="p-4 font-semibold">Schedule</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {offers.map((offer) => {
                const stateLabel = getOfferStatusText(offer);
                return (
                  <tr key={offer.id} className="transition-colors hover:bg-surface-secondary/45">
                    <td className="p-4">
                      <p className="font-semibold text-foreground">{offer.label}</p>
                      {offer.is_student_offer ? (
                        <p className="text-xs text-primary">Promotional Student Tier</p>
                      ) : null}
                    </td>
                    <td className="p-4 text-xs text-muted-foreground">
                      <p className="font-medium text-foreground">
                        {offer.product?.name ?? "All Products"}
                      </p>
                      {offer.plan ? (
                        <p className="text-subtle-foreground">
                          {offer.plan.name} ({offer.plan.duration_label})
                        </p>
                      ) : null}
                    </td>
                    <td className="p-4 font-mono text-xs font-semibold text-foreground">
                      {offer.discount_type && offer.discount_value !== null && offer.discount_value !== undefined
                        ? offer.discount_type === "percentage"
                          ? `${offer.discount_value}%`
                          : `INR ${offer.discount_value}`
                        : "Badge only"}
                    </td>
                    <td className="p-4 font-mono text-xs text-muted-foreground">
                      {offer.ends_at
                        ? `Ends ${new Date(offer.ends_at).toLocaleDateString()}`
                        : "No expiry"}
                    </td>
                    <td className="p-4">
                      <Button
                        variant={stateLabel === "Active" ? "default" : "outline"}
                        size="xs"
                        onClick={() => void toggleActive(offer)}
                      >
                        {stateLabel}
                      </Button>
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => openEdit(offer)}
                          aria-label={`Edit ${offer.label}`}
                        >
                          <Edit3 className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setDeleteTarget(offer)}
                          aria-label={`Delete ${offer.label}`}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {form.id ? "Edit Offer" : "Create Offer"}
            </DialogTitle>
            <DialogDescription>
              Expired or inactive offers are automatically blocked from checkout
              calculations.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="offer-label">Offer Label *</Label>
              <Input
                id="offer-label"
                required
                value={form.label}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, label: e.target.value }))
                }
                placeholder="e.g. Launch Tier, Seasonal Offer"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="offer-product">Product Target</Label>
                <Select
                  value={form.product_id}
                  onValueChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      product_id: value,
                      plan_id: "none",
                    }))
                  }
                >
                  <SelectTrigger id="offer-product" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">All / Unassigned</SelectItem>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="offer-plan">Specific Plan (Optional)</Label>
                <Select
                  value={form.plan_id}
                  onValueChange={(value) =>
                    setForm((prev) => ({ ...prev, plan_id: value }))
                  }
                >
                  <SelectTrigger id="offer-plan" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Any Plan</SelectItem>
                    {filteredPlans.map((plan) => (
                      <SelectItem key={plan.id} value={plan.id}>
                        {plan.name} ({plan.duration_label})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="offer-type">Discount Type</Label>
                <Select
                  value={form.discount_type}
                  onValueChange={(value) =>
                    setForm((prev) => ({ ...prev, discount_type: value }))
                  }
                >
                  <SelectTrigger id="offer-type" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Label Only (No Price Deduction)</SelectItem>
                    <SelectItem value="percentage">Percentage (%)</SelectItem>
                    <SelectItem value="fixed">Fixed Amount (INR)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="offer-val">Discount Value</Label>
                <Input
                  id="offer-val"
                  type="number"
                  step="0.01"
                  min={0}
                  disabled={form.discount_type === "none"}
                  value={form.discount_value}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, discount_value: e.target.value }))
                  }
                  className="font-mono"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="offer-start">Start Date</Label>
                <Input
                  id="offer-start"
                  type="datetime-local"
                  value={form.starts_at}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, starts_at: e.target.value }))
                  }
                  className="font-mono"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="offer-end">Expiry Date</Label>
                <Input
                  id="offer-end"
                  type="datetime-local"
                  value={form.ends_at}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, ends_at: e.target.value }))
                  }
                  className="font-mono"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="offer-desc">Description</Label>
              <Textarea
                id="offer-desc"
                rows={2}
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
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
                <span>Offer Active</span>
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
                <span>Student-Specific Promo</span>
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
                {saving ? "Saving..." : form.id ? "Save Changes" : "Create Offer"}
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
        title="Delete Offer"
        description={`Delete "${deleteTarget?.label ?? ""}" permanently?`}
        confirmLabel="Delete Offer"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
