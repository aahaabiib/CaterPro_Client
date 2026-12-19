"use client";

import { BadgeDollarSign, CalendarCheck, CheckCircle2, Hourglass, Package, Store, Users } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { ErrorState, PageHeader, Spinner, StatCard } from "@/components/ui";
import { Card, HBarChart, RevenueChart, StatusPie } from "@/components/dashboard/Charts";
import { currency } from "@/lib/utils";

export default function AdminOverview() {
  const { data, loading, error, reload } = useApi("/analytics/admin");
  if (loading) return <Spinner label="Loading platform statistics…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <>
      <PageHeader title="Platform overview" subtitle="Live statistics aggregated across CaterPro." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Registered Customers" value={data.totalCustomers} icon={Users} tone="secondary" />
        <StatCard label="Catering Managers" value={data.totalManagers} icon={Store} tone="primary" />
        <StatCard label="Catering Packages" value={data.totalPackages} icon={Package} tone="warning" />
        <StatCard label="Total Bookings" value={data.totalBookings} icon={CalendarCheck} tone="secondary" />
        <StatCard label="Completed Events" value={data.completedEvents} icon={CheckCircle2} tone="success" />
        <StatCard label="Total Revenue Received" value={currency(data.totalRevenue)} icon={BadgeDollarSign} tone="accent" />
      </div>
      <div className="mt-4">
        <StatCard label="Completed bookings awaiting payment" value={data.awaitingPayment.count} icon={Hourglass} tone="warning" hint={`${currency(data.awaitingPayment.amount)} outstanding`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Monthly revenue"><RevenueChart data={data.monthlyRevenue} /></Card>
        <Card title="Booking status distribution"><StatusPie data={data.statusDistribution} /></Card>
        <Card title="Most popular packages"><HBarChart data={data.popularPackages} /></Card>
        <Card title="Total bookings per catering manager"><HBarChart data={data.bookingsPerManager} nameKey="managerName" valueKey="totalBookings" color="#b3411a" /></Card>
      </div>
    </>
  );
}
