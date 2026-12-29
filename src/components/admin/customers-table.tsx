"use client";

import { useMemo, useState } from "react";
import { Search, Users } from "lucide-react";
import type { AdminCustomerSummary } from "@/lib/admin/queries";
import { formatCurrency } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/state-feedback";

interface CustomersTableProps {
  customers: AdminCustomerSummary[];
}

export function CustomersTable({ customers }: CustomersTableProps) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
    );
  }, [customers, search]);

  return (
    <div className="space-y-6">
      <div className="relative w-full max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-subtle-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customers by name or email..."
          className="pl-10"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="size-5" aria-hidden="true" />}
          title="No customer records found"
          description="Registered customers and checkout buyers will appear here."
        />
      ) : (
        <div className="clay-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-secondary/60 text-xs text-muted-foreground">
                <th className="p-4 font-semibold">Customer Identity</th>
                <th className="p-4 font-semibold">Email</th>
                <th className="p-4 font-semibold">Source</th>
                <th className="p-4 font-semibold">Total Orders</th>
                <th className="p-4 font-semibold">Verified Spending</th>
                <th className="p-4 font-semibold">Joined / First Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((customer) => (
                <tr key={customer.id} className="transition-colors hover:bg-surface-secondary/45">
                  <td className="p-4 font-semibold text-foreground">{customer.name}</td>
                  <td className="p-4 font-mono text-xs text-muted-foreground">
                    {customer.email}
                  </td>
                  <td className="p-4 text-xs text-muted-foreground">
                    {customer.source === "profile"
                      ? "Registered Account"
                      : "Checkout Buyer"}
                  </td>
                  <td className="p-4 font-mono font-medium text-foreground">
                    {customer.totalOrders}
                  </td>
                  <td className="p-4 font-mono font-semibold text-foreground">
                    {formatCurrency(
                      customer.verifiedSpending,
                      customer.currency
                    )}
                  </td>
                  <td className="p-4 font-mono text-xs text-muted-foreground">
                    {new Date(customer.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
