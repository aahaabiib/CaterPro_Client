"use client";

import Link from "next/link";
import { BadgeDollarSign, CalendarCheck, CheckCircle2, Hourglass, ListChecks, Package, Receipt } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { ErrorState, PageHeader, Spinner, StatCard } from "@/components/ui";
import { Card, HBarChart, RevenueChart, StatusPie } from "@/components/dashboard/Charts";
import { currency, formatDate } from "@/lib/utils";

export default function ManagerOverview() {
  const { data, loading, error, reload } = useApi("/analytics/manager");
  if (loading) return <Spinner label="Loading analytics…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <>
      <PageHeader title="Business overview" subtitle="Your packages, bookings and revenue at a glance." action={<Link href="/dashboard/manager/packages" className="btn btn-primary btn-sm h-10">Manage packages</Link>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total Packages" value={data.totalPackages} icon={Package} tone="secondary" />
        <StatCard label="Booking Requests" value={data.totalBookings} icon={ListChecks} tone="primary" />
        <StatCard label="Confirmed Bookings" value={data.confirmedBookings} icon={CalendarCheck} tone="warning" />
        <StatCard label="Completed Events" value={data.completedEvents} icon={CheckCircle2} tone="success" />
        <StatCard label="Total Revenue" value={currency(data.totalRevenue)} icon={BadgeDollarSign} tone="accent" hint="Received via verified payments" />
        <StatCard label="Awaiting Payment" value={data.awaitingPayment.count} icon={Hourglass} tone="warning" hint={`${currency(data.awaitingPayment.amount)} outstanding`} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <StatCard label="Total Revenue Received" value={currency(data.totalRevenue)} icon={BadgeDollarSign} tone="success" />
        <StatCard label="Successful Transactions" value={data.successfulTransactions} icon={Receipt} tone="secondary" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Monthly revenue"><RevenueChart data={data.monthlyRevenue} /></Card>
        <Card title="Booking status distribution"><StatusPie data={data.statusDistribution} /></Card>
        <Card title="Most popular packages"><HBarChart data={data.popularPackages} /></Card>
        <Card title="Completed events awaiting payment">
          {data.awaitingList.length === 0 ? (
            <p className="py-14 text-center text-sm text-base-content/50">Nothing outstanding 🎉</p>
          ) : (
            <ul className="divide-y divide-base-300">
              {data.awaitingList.map((b) => (
                <li key={b._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-secondary">{b.customerName}</p>
                    <p className="truncate text-xs text-base-content/60">{b.packageSnapshot.name} · {formatDate(b.eventDate)}</p>
                  </div>
                  <span className="font-semibold text-warning">{currency(b.totalAmount)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
