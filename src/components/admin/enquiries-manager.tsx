"use client";

import { useMemo, useState } from "react";
import { Edit3, MessageSquare, Search, Trash2 } from "lucide-react";
import type { Enquiry, EnquiryStatus } from "@/types/marketplace";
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
import { Textarea } from "@/components/ui/textarea";

interface EnquiriesManagerProps {
  initialEnquiries: Enquiry[];
}

export function EnquiriesManager({ initialEnquiries }: EnquiriesManagerProps) {
  const { notify } = useAdminToast();
  const [enquiries, setEnquiries] = useState<Enquiry[]>(initialEnquiries);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editing, setEditing] = useState<Enquiry | null>(null);
  const [nextStatus, setNextStatus] = useState<EnquiryStatus>("new");
  const [adminNotes, setAdminNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Enquiry | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (q) {
        const hay = [
          item.customer_name,
          item.customer_email ?? "",
          item.customer_phone ?? "",
          item.product_name ?? "",
          item.message,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [enquiries, search, statusFilter]);

  function openEdit(item: Enquiry) {
    setEditing(item);
    setNextStatus(item.status);
    setAdminNotes(item.admin_notes ?? "");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, admin_notes: adminNotes }),
      });
      const data = await res.json();
      if (!res.ok || !data.enquiry) {
        notify({ tone: "error", title: "Update failed", description: data.error });
        return;
      }
      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === editing.id ? (data.enquiry as Enquiry) : item
        )
      );
      setEditing(null);
      notify({ tone: "success", title: "Enquiry updated" });
    } catch {
      notify({ tone: "error", title: "Network error" });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        notify({ tone: "error", title: "Delete failed", description: data.error });
        return;
      }
      setEnquiries((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
      notify({ tone: "success", title: "Enquiry deleted" });
    } catch {
      notify({ tone: "error", title: "Network error" });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="clay-card grid gap-3 p-4 md:grid-cols-12">
        <div className="relative md:col-span-8">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-subtle-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, email, product, or message..."
            className="pl-10"
          />
        </div>
        <div className="md:col-span-4">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="size-5" />}
          title="No customer enquiries found"
          description="Contact page and product enquiry submissions appear here for admin follow-up."
        />
      ) : (
        <div className="clay-card w-full overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-secondary/60 text-xs text-muted-foreground">
                <th className="p-4 font-semibold">Customer</th>
                <th className="p-4 font-semibold">Product</th>
                <th className="p-4 font-semibold">Message</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Date</th>
                <th className="p-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-surface-secondary/40">
                  <td className="p-4">
                    <p className="font-semibold text-foreground">
                      {item.customer_name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.customer_email || item.customer_phone || "—"}
                    </p>
                  </td>
                  <td className="p-4 text-xs text-foreground">
                    {item.product_name || "General"}
                  </td>
                  <td className="max-w-xs truncate p-4 text-xs text-muted-foreground">
                    {item.message}
                  </td>
                  <td className="p-4">
                    <span className="rounded-full border border-border bg-surface-secondary px-2.5 py-0.5 font-mono text-xs font-medium text-foreground">
                      {item.status}
                    </span>
                  </td>
                  <td className="p-4 font-mono text-xs text-muted-foreground">
                    {new Date(item.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => openEdit(item)}
                        aria-label={`Manage enquiry from ${item.customer_name}`}
                      >
                        <Edit3 className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Delete enquiry from ${item.customer_name}`}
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

      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          {editing ? (
            <>
              <DialogHeader>
                <DialogTitle>Enquiry from {editing.customer_name}</DialogTitle>
                <DialogDescription>
                  Update follow-up status and internal admin notes.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSave} className="space-y-4">
                <div className="clay-inset space-y-1.5 p-3.5 text-xs">
                  <p className="font-semibold text-foreground">Message</p>
                  <p className="whitespace-pre-wrap text-muted-foreground">
                    {editing.message}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="enq-status">Status</Label>
                  <Select
                    value={nextStatus}
                    onValueChange={(v) => setNextStatus(v as EnquiryStatus)}
                  >
                    <SelectTrigger id="enq-status" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="enq-notes">Admin Notes</Label>
                  <Textarea
                    id="enq-notes"
                    rows={3}
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Record follow-up notes..."
                  />
                </div>

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditing(null)}
                  >
                    Close
                  </Button>
                  <Button type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Save Update"}
                  </Button>
                </DialogFooter>
              </form>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete Enquiry"
        description={`Delete enquiry from "${deleteTarget?.customer_name ?? ""}"?`}
        confirmLabel="Delete Enquiry"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
