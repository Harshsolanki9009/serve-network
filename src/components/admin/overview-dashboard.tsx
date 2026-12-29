import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  IndianRupee,
  Package,
  ShoppingCart,
  Users,
} from "lucide-react";
import type { AdminOverviewStats } from "@/lib/admin/queries";
import { formatCurrency } from "@/lib/format";
import type { OrderStatus } from "@/types/marketplace";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/state-feedback";

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: "Pending Payment",
  payment_submitted: "Payment Submitted",
  payment_verified: "Payment Verified",
  processing: "Processing",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

interface OverviewDashboardProps {
  stats: AdminOverviewStats;
}

export function OverviewDashboard({ stats }: OverviewDashboardProps) {
  const kpis = [
    {
      label: "Total Orders",
      value: String(stats.totalOrders),
      icon: ShoppingCart,
      hint: "All recorded customer orders",
      iconWrap: "border-[#6D9FE8]/35 bg-[#EFF5FD] text-[#29589E]",
    },
    {
      label: "Pending Orders",
      value: String(stats.pendingOrders),
      icon: Clock,
      hint: "Awaiting UPI or submission",
      iconWrap: "border-[#F5B78D]/50 bg-[#FDF5EE] text-[#854A22]",
    },
    {
      label: "Completed Orders",
      value: String(stats.completedOrders),
      icon: BadgeCheck,
      hint: "Fulfilled subscriptions",
      iconWrap: "border-[#A7CFC0]/50 bg-[#EFF7F4] text-[#225949]",
    },
    {
      label: "Verification Pending",
      value: String(stats.pendingPaymentVerifications),
      icon: BadgeCheck,
      hint: "Manual UPI queue",
      iconWrap: "border-[#F28D83]/45 bg-[#FDF0EE] text-[#8F332B]",
    },
    {
      label: "Total Customers",
      value: String(stats.totalCustomers),
      icon: Users,
      hint: "Profiles & unique buyers",
      iconWrap: "border-[#A995E8]/40 bg-[#F4F1FC] text-[#4C3988]",
    },
    {
      label: "Published Products",
      value: String(stats.publishedProducts),
      icon: Package,
      hint: "Visible on marketplace",
      iconWrap: "border-[#6D9FE8]/35 bg-[#EFF5FD] text-[#29589E]",
    },
    {
      label: "Verified Revenue",
      value: formatCurrency(stats.verifiedRevenue, "INR"),
      icon: IndianRupee,
      hint: "Verified, processing & completed",
      iconWrap: "border-[#A7CFC0]/50 bg-[#EFF7F4] text-[#225949]",
    },
  ];

  const totalDistCount = Object.values(stats.statusDistribution).reduce(
    (sum, v) => sum + v,
    0
  );

  return (
    <div className="space-y-8">
      {/* Colorful KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription className="text-xs font-semibold text-muted-foreground">
                  {item.label}
                </CardDescription>
                <div
                  className={`flex size-9 items-center justify-center rounded-xl border shadow-xs ${item.iconWrap}`}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="font-mono text-2xl font-bold text-foreground">
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-subtle-foreground">{item.hint}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Status Distribution & Revenue Overview */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="text-base text-foreground">
              Order Status Distribution
            </CardTitle>
            <CardDescription>
              Live counts across every stage of the manual UPI workflow.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {(Object.keys(STATUS_LABELS) as OrderStatus[]).map((statusKey, idx) => {
              const count = stats.statusDistribution[statusKey] ?? 0;
              const pct =
                totalDistCount > 0
                  ? Math.round((count / totalDistCount) * 100)
                  : 0;
              const barColors = [
                "bg-[#F5B78D]",
                "bg-[#6D9FE8]",
                "bg-[#A7CFC0]",
                "bg-[#A995E8]",
                "bg-[#6D9FE8]",
                "bg-[#F28D83]",
                "bg-[#8D9099]",
              ];
              return (
                <div key={statusKey} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">
                      {STATUS_LABELS[statusKey]}
                    </span>
                    <span className="font-mono text-muted-foreground">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full border border-border bg-surface-secondary">
                    <div
                      className={`h-full rounded-full transition-all ${barColors[idx % barColors.length]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="clay-panel-blue lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-base text-foreground">
              Revenue Overview
            </CardTitle>
            <CardDescription>
              Calculated strictly from manually verified, processing, and
              completed orders.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl border border-[#6D9FE8]/25 bg-white p-4 shadow-xs">
              <p className="text-xs font-semibold text-[#29589E]">
                Verified Revenue Total
              </p>
              <p className="mt-1 font-mono text-3xl font-bold text-foreground">
                {formatCurrency(stats.verifiedRevenue, "INR")}
              </p>
            </div>
            <div className="space-y-2 text-xs text-muted-foreground">
              <div className="flex items-center justify-between">
                <span>Orders pending verification</span>
                <span className="font-mono font-semibold text-foreground">
                  {stats.pendingPaymentVerifications}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Completed orders</span>
                <span className="font-mono font-semibold text-foreground">
                  {stats.completedOrders}
                </span>
              </div>
            </div>
            <div className="pt-2">
              <Link
                href="/admin/payments"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary underline-offset-4 hover:underline"
              >
                <span>Open Payment Verification Queue</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders & Latest Payment Submissions */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base text-foreground">
                Recent Orders
              </CardTitle>
              <CardDescription>Latest orders placed on checkout.</CardDescription>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {stats.recentOrders.length === 0 ? (
              <EmptyState
                title="No orders yet"
                description="Orders created by customers will appear here."
                className="py-8"
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="pb-2 font-semibold">Order</th>
                      <th className="pb-2 font-semibold">Customer</th>
                      <th className="pb-2 font-semibold">Status</th>
                      <th className="pb-2 text-right font-semibold">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {stats.recentOrders.map((order) => (
                      <tr key={order.id} className="text-foreground">
                        <td className="py-2.5 font-mono font-medium">
                          {order.order_number}
                        </td>
                        <td className="py-2.5">{order.customer_name}</td>
                        <td className="py-2.5 font-mono text-[11px] text-muted-foreground">
                          {order.status}
                        </td>
                        <td className="py-2.5 text-right font-mono font-semibold">
                          {formatCurrency(order.total_amount, order.currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base text-foreground">
                Latest Payment Submissions
              </CardTitle>
              <CardDescription>
                Manual UTR references awaiting review.
              </CardDescription>
            </div>
            <Link
              href="/admin/payments"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Review queue
            </Link>
          </CardHeader>
          <CardContent>
            {stats.latestSubmissions.length === 0 ? (
              <EmptyState
                title="No payment submissions yet"
                description="Submitted UPI references will appear here."
                className="py-8"
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="pb-2 font-semibold">Order</th>
                      <th className="pb-2 font-semibold">UTR Reference</th>
                      <th className="pb-2 font-semibold">State</th>
                      <th className="pb-2 text-right font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {stats.latestSubmissions.map((sub) => (
                      <tr key={sub.id} className="text-foreground">
                        <td className="py-2.5 font-mono font-medium">
                          {sub.order?.order_number ?? "—"}
                        </td>
                        <td className="py-2.5 font-mono">{sub.upi_reference}</td>
                        <td className="py-2.5 font-mono text-[11px] text-muted-foreground">
                          {sub.verification_status}
                        </td>
                        <td className="py-2.5 text-right font-mono font-semibold">
                          {formatCurrency(
                            sub.amount_submitted,
                            sub.order?.currency ?? "INR"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
