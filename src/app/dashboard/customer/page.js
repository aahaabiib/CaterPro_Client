"use client";

import Link from "next/link";
import { CheckCircle2, ClipboardList, Clock, ListChecks, Wallet } from "lucide-react";
import { useApi } from "@/lib/useApi";
import { EmptyState, ErrorState, PageHeader, Spinner, StatCard } from "@/components/ui";
import { Card, StatusPie } from "@/components/dashboard/Charts";
import { PaymentBadge, StatusBadge } from "@/components/dashboard/BookingBits";
import { currency, formatDate } from "@/lib/utils";
import { useSession } from "@/lib/auth-client";

export default function CustomerOverview() {
  const { data: session } = useSession();
  const { data, loading, error, reload } = useApi("/analytics/customer");

  if (loading) return <Spinner label="Loading your dashboard…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <>
      <PageHeader title={`Hello, ${session?.user?.name?.split(" ")[0] || "there"} 👋`} subtitle="Here is what's happening with your events." action={<Link href="/dashboard/customer/packages" className="btn btn-primary btn-sm h-10">Book a package</Link>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total Bookings" value={data.totalBookings} icon={ListChecks} tone="secondary" />
        <StatCard label="Pending Requests" value={data.pendingRequests} icon={Clock} tone="warning" />
        <StatCard label="Confirmed" value={data.confirmedBookings} icon={ClipboardList} tone="primary" />
        <StatCard label="Completed Events" value={data.completedEvents} icon={CheckCircle2} tone="success" />
        <StatCard label="Total Paid" value={currency(data.totalPaid)} icon={Wallet} tone="accent" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card title="Recent bookings">
          {data.recentBookings.length === 0 ? (
            <EmptyState title="No bookings yet" message="Pick a catering package and submit your first request." action={<Link href="/packages" className="btn btn-primary btn-sm">Browse packages</Link>} />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Package</th><th>Event date</th><th>Total</th><th>Status</th><th>Payment</th></tr></thead>
                <tbody>
                  {data.recentBookings.map((b) => (
                    <tr key={b._id} className="hover">
                      <td><Link href={`/dashboard/customer/bookings/${b._id}`} className="font-semibold text-secondary hover:text-primary">{b.packageSnapshot.name}</Link></td>
                      <td className="whitespace-nowrap">{formatDate(b.eventDate)}</td>
                      <td className="whitespace-nowrap font-semibold">{currency(b.totalAmount)}</td>
                      <td><StatusBadge status={b.status} /></td>
                      <td><PaymentBadge booking={b} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
        <Card title="Booking status"><StatusPie data={data.statusDistribution} /></Card>
      </div>
    </>
  );
}
