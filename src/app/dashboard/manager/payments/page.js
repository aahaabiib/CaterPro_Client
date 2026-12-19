"use client";

import { BadgeDollarSign, Hourglass, Receipt } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { EmptyState, ErrorState, PageHeader, Spinner, StatCard } from "@/components/ui";
import { Card } from "@/components/dashboard/Charts";
import TransactionTable from "@/components/dashboard/TransactionTable";
import { currency, formatDate } from "@/lib/utils";

export default function ManagerPayments() {
  const { data, loading, error, reload } = useApi("/payments/manager");
  if (loading) return <Spinner label="Loading payments…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const paid = data.items.filter((t) => t.status === "Paid");
  const received = paid.reduce((s, t) => s + t.amount, 0);
  const pending = data.awaiting.reduce((s, b) => s + b.totalAmount, 0);

  return (
    <>
      <PageHeader title="Payments & Revenue" subtitle="Payments are marked Paid only after server-side verification — never manually." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Revenue Received" value={currency(received)} icon={BadgeDollarSign} tone="success" />
        <StatCard label="Successful Transactions" value={paid.length} icon={Receipt} tone="secondary" />
        <StatCard label="Pending Payments" value={currency(pending)} icon={Hourglass} tone="warning" hint={`${data.awaiting.length} completed event(s)`} />
      </div>

      <Card title="Completed bookings awaiting customer payment" className="mt-6">
        {data.awaiting.length === 0 ? <p className="py-8 text-center text-sm text-base-content/50">No outstanding payments</p> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Customer</th><th>Package</th><th>Event date</th><th>Amount due</th></tr></thead>
              <tbody>
                {data.awaiting.map((b) => (
                  <tr key={b._id}><td className="font-semibold text-secondary">{b.customerName}</td><td>{b.packageSnapshot.name}</td><td className="whitespace-nowrap">{formatDate(b.eventDate)}</td><td className="font-semibold text-warning">{currency(b.totalAmount)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <h2 className="mb-3 mt-8 text-lg font-semibold text-secondary">Transactions</h2>
      {data.items.length === 0 ? <EmptyState title="No transactions yet" message="Payments from customers will be listed here." /> : <TransactionTable items={data.items} />}
    </>
  );
}
