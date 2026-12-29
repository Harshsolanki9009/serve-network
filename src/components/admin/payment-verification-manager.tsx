"use client";

import { useMemo, useState } from "react";
import { BadgeCheck, Eye, ShieldAlert, XCircle } from "lucide-react";
import { useAdminToast } from "@/components/admin/admin-toast";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { formatCurrency } from "@/lib/format";
import type { Order, PaymentSubmission } from "@/types/marketplace";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { EmptyState } from "@/components/ui/state-feedback";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

type SubmissionWithOrder = PaymentSubmission & {
  order?: Pick<
    Order,
    | "id"
    | "order_number"
    | "customer_name"
    | "customer_email"
    | "customer_phone"
    | "currency"
    | "total_amount"
    | "status"
    | "created_at"
  > | null;
};

interface PaymentVerificationManagerProps {
  initialSubmissions: SubmissionWithOrder[];
}

export function PaymentVerificationManager({
  initialSubmissions,
}: PaymentVerificationManagerProps) {
  const { notify } = useAdminToast();
  const [submissions, setSubmissions] =
    useState<SubmissionWithOrder[]>(initialSubmissions);
  const [filterTab, setFilterTab] = useState("queue");

  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [proofExpires, setProofExpires] = useState<number>(120);
  const [loadingProofId, setLoadingProofId] = useState<string | null>(null);

  const [verifyTarget, setVerifyTarget] = useState<SubmissionWithOrder | null>(
    null
  );
  const [rejectTarget, setRejectTarget] = useState<SubmissionWithOrder | null>(
    null
  );
  const [rejectionReason, setRejectionReason] = useState("");
  const [processing, setProcessing] = useState(false);

  const filtered = useMemo(() => {
    switch (filterTab) {
      case "queue":
        return submissions.filter(
          (s) =>
            s.verification_status === "pending" ||
            s.verification_status === "submitted"
        );
      case "verified":
        return submissions.filter((s) => s.verification_status === "verified");
      case "rejected":
        return submissions.filter((s) => s.verification_status === "rejected");
      default:
        return submissions;
    }
  }, [submissions, filterTab]);

  async function openSignedProof(submissionId: string) {
    setLoadingProofId(submissionId);
    try {
      const res = await fetch(`/api/admin/payments/${submissionId}/proof`);
      const data = await res.json();
      if (!res.ok || !data.signedUrl) {
        notify({
          tone: "error",
          title: "Cannot load proof",
          description: data.error,
        });
        return;
      }
      setProofUrl(data.signedUrl);
      setProofExpires(data.expiresInSeconds ?? 120);
    } catch {
      notify({ tone: "error", title: "Network error while signing URL" });
    } finally {
      setLoadingProofId(null);
    }
  }

  async function submitDecision(
    submission: SubmissionWithOrder,
    decision: "verified" | "rejected",
    reason?: string
  ) {
    setProcessing(true);
    try {
      const res = await fetch("/api/admin/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: submission.id,
          decision,
          rejectionReason: reason,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.submission) {
        notify({
          tone: "error",
          title: "Verification action failed",
          description: data.error,
        });
        return;
      }

      const updated = data.submission as PaymentSubmission;
      setSubmissions((prev) =>
        prev.map((s) =>
          s.id === submission.id
            ? {
                ...s,
                ...updated,
                order: s.order
                  ? {
                      ...s.order,
                      status:
                        decision === "verified"
                          ? "payment_verified"
                          : "rejected",
                    }
                  : null,
              }
            : s
        )
      );
      setVerifyTarget(null);
      setRejectTarget(null);
      setRejectionReason("");
      notify({
        tone: "success",
        title:
          decision === "verified"
            ? "Payment marked verified"
            : "Payment rejected",
      });
    } catch {
      notify({ tone: "error", title: "Network error" });
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="clay-card flex items-start gap-3 p-4 text-xs leading-relaxed text-muted-foreground">
        <ShieldAlert className="mt-0.5 size-4 shrink-0 text-primary" />
        <p>
          Independently verify incoming UPI bank/app settlement before clicking
          Verify. Proof screenshots are stored in private Storage and viewed via
          short-lived 120-second signed URLs.
        </p>
      </div>

      <Tabs value={filterTab} onValueChange={setFilterTab}>
        <TabsList>
          <TabsTrigger value="queue">Awaiting Review</TabsTrigger>
          <TabsTrigger value="verified">Verified</TabsTrigger>
          <TabsTrigger value="rejected">Rejected</TabsTrigger>
          <TabsTrigger value="all">All History</TabsTrigger>
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<BadgeCheck className="size-5" />}
          title="No payment submissions in this view"
          description="Customer UTR submissions awaiting manual review appear here."
        />
      ) : (
        <div className="clay-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-secondary/60 text-xs text-muted-foreground">
                <th className="p-4 font-semibold">Order</th>
                <th className="p-4 font-semibold">Customer</th>
                <th className="p-4 font-semibold">UTR / Reference</th>
                <th className="p-4 font-semibold">Amount</th>
                <th className="p-4 font-semibold">Submitted</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Proof</th>
                <th className="p-4 text-right font-semibold">Review</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((sub) => {
                const isPendingReview =
                  sub.verification_status === "pending" ||
                  sub.verification_status === "submitted";

                return (
                  <tr key={sub.id} className="transition-colors hover:bg-surface-secondary/45">
                    <td className="p-4 font-mono text-xs font-semibold text-foreground">
                      {sub.order?.order_number ?? "—"}
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-foreground">
                        {sub.order?.customer_name ?? "Customer"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {sub.order?.customer_email ?? "—"}
                      </p>
                    </td>
                    <td className="p-4">
                      <p className="font-mono text-xs font-medium text-foreground">
                        {sub.upi_reference}
                      </p>
                      {sub.payer_upi_id ? (
                        <p className="text-xs text-muted-foreground">
                          From: {sub.payer_upi_id}
                        </p>
                      ) : null}
                    </td>
                    <td className="p-4 font-mono font-semibold text-foreground">
                      {formatCurrency(
                        sub.amount_submitted,
                        sub.order?.currency ?? "INR"
                      )}
                    </td>
                    <td className="p-4 font-mono text-xs text-muted-foreground">
                      {new Date(sub.created_at).toLocaleString()}
                    </td>
                    <td className="p-4">
                      <span className="rounded-full border border-border bg-surface-secondary px-2.5 py-0.5 font-mono text-xs font-medium text-foreground">
                        {sub.verification_status}
                      </span>
                      {sub.rejection_reason ? (
                        <p className="mt-1 max-w-44 text-[11px] text-muted-foreground">
                          {sub.rejection_reason}
                        </p>
                      ) : null}
                    </td>
                    <td className="p-4">
                      {sub.proof_storage_path ? (
                        <Button
                          variant="outline"
                          size="xs"
                          disabled={loadingProofId === sub.id}
                          onClick={() => void openSignedProof(sub.id)}
                        >
                          <Eye className="size-3.5" />
                          <span>
                            {loadingProofId === sub.id ? "Signing..." : "View Proof"}
                          </span>
                        </Button>
                      ) : (
                        <span className="text-xs text-subtle-foreground">None</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      {isPendingReview ? (
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            size="xs"
                            onClick={() => setVerifyTarget(sub)}
                          >
                            <BadgeCheck className="size-3.5" />
                            <span>Verify</span>
                          </Button>
                          <Button
                            variant="destructive"
                            size="xs"
                            onClick={() => {
                              setRejectionReason("");
                              setRejectTarget(sub);
                            }}
                          >
                            <XCircle className="size-3.5" />
                            <span>Reject</span>
                          </Button>
                        </div>
                      ) : (
                        <span className="font-mono text-xs text-subtle-foreground">
                          {sub.verified_at
                            ? `Reviewed ${new Date(sub.verified_at).toLocaleDateString()}`
                            : "Reviewed"}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Signed URL Proof Viewer */}
      <Dialog
        open={Boolean(proofUrl)}
        onOpenChange={(open) => {
          if (!open) setProofUrl(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Private Payment Proof Preview</DialogTitle>
            <DialogDescription>
              Short-lived signed URL (expires in {proofExpires}s). Screenshot
              alone never auto-verifies payment.
            </DialogDescription>
          </DialogHeader>
          {proofUrl ? (
            <div className="clay-inset overflow-hidden p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={proofUrl}
                alt="Customer payment proof screenshot"
                className="mx-auto max-h-[60vh] rounded-xl object-contain"
              />
            </div>
          ) : null}
          <DialogFooter showCloseButton />
        </DialogContent>
      </Dialog>

      {/* Verify Confirmation */}
      <ConfirmDialog
        open={Boolean(verifyTarget)}
        onOpenChange={(open) => {
          if (!open) setVerifyTarget(null);
        }}
        title="Confirm Manual UPI Verification"
        description={`Confirm that you independently verified UTR "${
          verifyTarget?.upi_reference ?? ""
        }" for ${formatCurrency(
          verifyTarget?.amount_submitted ?? 0,
          verifyTarget?.order?.currency ?? "INR"
        )}? This moves order ${verifyTarget?.order?.order_number ?? ""} to payment_verified.`}
        confirmLabel="Confirm & Verify Payment"
        loading={processing}
        onConfirm={() => {
          if (verifyTarget) {
            return submitDecision(verifyTarget, "verified");
          }
        }}
      />

      {/* Reject Payment Dialog */}
      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) setRejectTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reject Payment Submission</DialogTitle>
            <DialogDescription>
              Provide a clear reason for rejecting UTR{" "}
              <code className="font-mono text-foreground">
                {rejectTarget?.upi_reference}
              </code>
              .
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (rejectTarget) {
                void submitDecision(rejectTarget, "rejected", rejectionReason);
              }
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="reject-reason">Rejection Reason *</Label>
              <Textarea
                id="reject-reason"
                required
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. UTR not found in settlement history or amount mismatch."
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRejectTarget(null)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="destructive" disabled={processing}>
                {processing ? "Rejecting..." : "Reject Payment"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
