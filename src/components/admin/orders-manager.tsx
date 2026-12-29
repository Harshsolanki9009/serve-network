"use client";

import { useMemo, useState } from "react";
import { Eye, Search, ShoppingCart } from "lucide-react";
import { useAdminToast } from "@/components/admin/admin-toast";
import { formatCurrency } from "@/lib/format";
import { getAllowedNextOrderStatuses } from "@/lib/validators/order-transitions";
import type { Order, OrderStatus } from "@/types/marketplace";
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
import { Separator } from "@/components/ui/separator";
import { EmptyState } from "@/components/ui/state-feedback";
import { Textarea } from "@/components/ui/textarea";

interface OrdersManagerProps {
  initialOrders: Order[];
}

export function OrdersManager({ initialOrders }: OrdersManagerProps) {
  const { notify } = useAdminToast();
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [nextStatus, setNextStatus] = useState<OrderStatus>("pending_payment");
  const [adminNotes, setAdminNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) {
        return false;
      }
      if (dateFrom) {
        const fromMs = new Date(`${dateFrom}T00:00:00`).getTime();
        if (new Date(order.created_at).getTime() < fromMs) return false;
      }
      if (dateTo) {
        const toMs = new Date(`${dateTo}T23:59:59`).getTime();
        if (new Date(order.created_at).getTime() > toMs) return false;
      }
      if (q) {
        const haystack = [
          order.order_number,
          order.customer_name,
          order.customer_email,
          order.customer_phone,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [orders, search, statusFilter, dateFrom, dateTo]);

  function openOrderDetail(order: Order) {
    setSelectedOrder(order);
    setNextStatus(order.status);
    setAdminNotes(order.admin_notes ?? "");
  }

  async function handleUpdateStatus(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOrder) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/orders/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: selectedOrder.id,
          status: nextStatus,
          adminNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.order) {
        notify({
          tone: "error",
          title: "Status update blocked",
          description: data.error,
        });
        return;
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.id === selectedOrder.id
            ? {
                ...o,
                status: data.order.status,
                admin_notes: data.order.admin_notes,
                updated_at: data.order.updated_at,
              }
            : o
        )
      );
      setSelectedOrder((prev) =>
        prev
          ? {
              ...prev,
              status: data.order.status,
              admin_notes: data.order.admin_notes,
            }
          : null
      );
      notify({ tone: "success", title: "Order updated" });
    } catch {
      notify({ tone: "error", title: "Network error" });
    } finally {
      setSaving(false);
    }
  }

  const allowedTransitions = selectedOrder
    ? [
        selectedOrder.status,
        ...getAllowedNextOrderStatuses(selectedOrder.status),
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="clay-card grid gap-3 p-4 md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-subtle-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, name, email..."
            className="pl-10"
          />
        </div>
        <div className="md:col-span-3">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="pending_payment">pending_payment</SelectItem>
              <SelectItem value="payment_submitted">payment_submitted</SelectItem>
              <SelectItem value="payment_verified">payment_verified</SelectItem>
              <SelectItem value="processing">processing</SelectItem>
              <SelectItem value="completed">completed</SelectItem>
              <SelectItem value="rejected">rejected</SelectItem>
              <SelectItem value="cancelled">cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="md:col-span-2">
          <Input
            type="date"
            aria-label="From date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="font-mono text-xs"
          />
        </div>
        <div className="md:col-span-2">
          <Input
            type="date"
            aria-label="To date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="font-mono text-xs"
          />
        </div>
        <div className="flex items-center justify-end md:col-span-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch("");
              setStatusFilter("all");
              setDateFrom("");
              setDateTo("");
            }}
          >
            Reset
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="size-5" />}
          title="No orders match filters"
          description="Customer orders placed through checkout will appear here."
        />
      ) : (
        <div className="clay-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-secondary/60 text-xs text-muted-foreground">
                <th className="p-4 font-semibold">Order #</th>
                <th className="p-4 font-semibold">Customer</th>
                <th className="p-4 font-semibold">Items</th>
                <th className="p-4 font-semibold">Payment</th>
                <th className="p-4 font-semibold">Order Status</th>
                <th className="p-4 font-semibold">Total</th>
                <th className="p-4 font-semibold">Created</th>
                <th className="p-4 text-right font-semibold">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((order) => {
                const latestSub = order.payment_submissions?.[0];
                return (
                  <tr key={order.id} className="transition-colors hover:bg-surface-secondary/45">
                    <td className="p-4 font-mono text-xs font-semibold text-foreground">
                      {order.order_number}
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-foreground">
                        {order.customer_name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {order.customer_email}
                      </p>
                    </td>
                    <td className="p-4 font-mono text-xs text-muted-foreground">
                      {order.items?.length ?? 0} item(s)
                    </td>
                    <td className="p-4 font-mono text-xs text-muted-foreground">
                      {latestSub ? latestSub.verification_status : "none"}
                    </td>
                    <td className="p-4 font-mono text-xs font-medium text-foreground">
                      {order.status}
                    </td>
                    <td className="p-4 font-mono font-semibold text-foreground">
                      {formatCurrency(order.total_amount, order.currency)}
                    </td>
                    <td className="p-4 font-mono text-xs text-muted-foreground">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right">
                      <Button
                        variant="outline"
                        size="xs"
                        onClick={() => openOrderDetail(order)}
                      >
                        <Eye className="size-3.5" />
                        <span>Details</span>
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Order Snapshot & Fulfillment Dialog */}
      <Dialog
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => {
          if (!open) setSelectedOrder(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          {selectedOrder ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-mono">
                  {selectedOrder.order_number}
                </DialogTitle>
                <DialogDescription>
                  Historical item snapshots remain immutable regardless of
                  catalog price changes.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-5 text-sm">
                <div className="clay-inset grid gap-3 p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-subtle-foreground">Customer</p>
                    <p className="font-semibold text-foreground">
                      {selectedOrder.customer_name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {selectedOrder.customer_email}
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {selectedOrder.customer_phone}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-subtle-foreground">Order Total</p>
                    <p className="font-mono text-lg font-bold text-foreground">
                      {formatCurrency(
                        selectedOrder.total_amount,
                        selectedOrder.currency
                      )}
                    </p>
                    {selectedOrder.customer_note ? (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Note: {selectedOrder.customer_note}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Purchased Item Snapshots
                  </h3>
                  <ul className="clay-inset divide-y divide-border">
                    {(selectedOrder.items ?? []).map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 p-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-foreground">
                            {item.product_name_snapshot}
                          </p>
                          <p className="text-muted-foreground">
                            {item.plan_name_snapshot} (
                            {item.duration_label_snapshot}) &times;{" "}
                            {item.quantity} @{" "}
                            {formatCurrency(
                              item.unit_price_snapshot,
                              item.currency_snapshot
                            )}
                          </p>
                        </div>
                        <span className="font-mono font-semibold text-foreground">
                          {formatCurrency(
                            item.line_total,
                            item.currency_snapshot
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Separator />

                <form onSubmit={handleUpdateStatus} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="order-next-status">
                      Fulfillment Status Transition
                    </Label>
                    <Select
                      value={nextStatus}
                      onValueChange={(value) =>
                        setNextStatus(value as OrderStatus)
                      }
                    >
                      <SelectTrigger
                        id="order-next-status"
                        className="w-full font-mono"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="font-mono">
                        {allowedTransitions.map((statusOption) => (
                          <SelectItem key={statusOption} value={statusOption}>
                            {statusOption}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="order-admin-notes">Internal Admin Notes</Label>
                    <Textarea
                      id="order-admin-notes"
                      rows={2}
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="Fulfillment or verification notes..."
                    />
                  </div>

                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setSelectedOrder(null)}
                    >
                      Close
                    </Button>
                    <Button type="submit" disabled={saving}>
                      {saving ? "Updating..." : "Save Order Update"}
                    </Button>
                  </DialogFooter>
                </form>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
