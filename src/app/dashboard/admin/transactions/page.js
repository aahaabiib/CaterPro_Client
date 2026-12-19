"use client";

import { useState } from "react";
import { BadgeDollarSign, Hourglass, Receipt } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { EmptyState, ErrorState, PageHeader, Spinner, StatCard } from "@/components/ui";
import { Card } from "@/components/dashboard/Charts";
import TransactionTable from "@/components/dashboard/TransactionTable";
import { currency, formatDate } from "@/lib/utils";

export default function AdminTransactions() {
  const [status, setStatus] = useState("");
  const all = useApi("/payments/admin");
  const list = status ? (all.data?.items || []).filter((t) => t.status === status) : all.data?.items || [];

  if (all.loading) return <Spinner label="Loading transactions…" />;
  if (all.error) return <ErrorState message={all.error} onRetry={all.reload} />;

  const paid = all.data.items.filter((t) => t.status === "Paid");
  const revenue = paid.reduce((s, t) => s + t.amount, 0);
  const due = all.data.awaiting.reduce((s, b) => s + b.totalAmount, 0);

  return (
    <>
      <PageHeader title="Transactions" subtitle="Every payment on the platform, verified server-side." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Platform revenue" value={currency(revenue)} icon={BadgeDollarSign} tone="success" />
        <StatCard label="Successful transactions" value={paid.length} icon={Receipt} tone="secondary" />
        <StatCard label="Completed, payment pending" value={all.data.awaiting.length} icon={Hourglass} tone="warning" hint={`${currency(due)} outstanding`} />
      </div>

      <Card title="Completed bookings awaiting customer payment" className="mt-6">
        {all.data.awaiting.length === 0 ? <p className="py-6 text-center text-sm text-base-content/50">None outstanding</p> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Customer</th><th>Manager</th><th>Package</th><th>Event date</th><th>Amount due</th></tr></thead>
              <tbody>{all.data.awaiting.map((b) => <tr key={b._id}><td className="font-semibold text-secondary">{b.customerName}</td><td>{b.managerName}</td><td>{b.packageSnapshot.name}</td><td className="whitespace-nowrap">{formatDate(b.eventDate)}</td><td className="font-semibold text-warning">{currency(b.totalAmount)}</td></tr>)}</tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="mb-3 mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-secondary">All transactions</h2>
        <div className="flex gap-2">{["", "Paid", "Pending", "Failed", "Refunded"].map((s) => <button key={s || "all"} onClick={() => setStatus(s)} className={`btn btn-sm h-9 ${status === s ? "btn-secondary" : "btn-outline"}`}>{s || "All"}</button>)}</div>
      </div>
      {list.length === 0 ? <EmptyState title="No transactions" message="Nothing matches this filter yet." /> : <TransactionTable items={list} showManager />}
    </>
  );
}
