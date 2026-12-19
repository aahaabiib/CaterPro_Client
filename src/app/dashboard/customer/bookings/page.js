"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { CalendarX2, Eye, History, X } from "lucide-react";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { ConfirmDialog, EmptyState, ErrorState, PageHeader, TableSkeleton } from "@/components/ui";
import { PaymentBadge, StatusBadge } from "@/components/dashboard/BookingBits";
import PayButton from "@/components/dashboard/PayButton";
import { currency, formatDate, formatDateTime } from "@/lib/utils";

export default function MyBookings() {
  const bookings = useApi("/bookings/my");
  const payments = useApi("/payments/my");
  const [cancelId, setCancelId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("bookings");

  const cancel = async () => {
    setBusy(true);
    try {
      await api.patch(`/bookings/${cancelId}/cancel`);
      toast.success("Booking cancelled");
      setCancelId(null);
      bookings.reload();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const items = bookings.data?.items || [];

  return (
    <>
      <PageHeader title="My Bookings" subtitle="Track requests, event progress and payments." />

      <div role="tablist" className="tabs tabs-box mb-5 w-fit bg-base-100">
        <button role="tab" className={`tab ${tab === "bookings" ? "tab-active" : ""}`} onClick={() => setTab("bookings")}>Bookings</button>
        <button role="tab" className={`tab ${tab === "history" ? "tab-active" : ""}`} onClick={() => setTab("history")}>Payment history</button>
      </div>

      {tab === "bookings" ? (
        bookings.loading ? <TableSkeleton cols={7} /> : bookings.error ? <ErrorState message={bookings.error} onRetry={bookings.reload} /> : items.length === 0 ? (
          <EmptyState icon={CalendarX2} title="No bookings yet" message="Your booking requests will show up here." action={<Link href="/packages" className="btn btn-primary btn-sm">Explore packages</Link>} />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Package</th><th>Event date</th><th>Guests</th><th>Total</th><th>Booking</th><th>Payment</th><th className="text-right">Actions</th></tr></thead>
              <tbody>
                {items.map((b) => (
                  <tr key={b._id} className="hover">
                    <td className="min-w-44 font-semibold text-secondary">{b.packageSnapshot.name}</td>
                    <td className="whitespace-nowrap">{formatDate(b.eventDate)}</td>
                    <td>{b.guestCount}</td>
                    <td className="whitespace-nowrap font-semibold">{currency(b.totalAmount)}</td>
                    <td><StatusBadge status={b.status} /></td>
                    <td><PaymentBadge booking={b} /></td>
                    <td>
                      <div className="flex justify-end gap-1.5">
                        <Link href={`/dashboard/customer/bookings/${b._id}`} className="btn btn-ghost btn-xs h-8" title="View details"><Eye size={15} /> View</Link>
                        {b.status === "Pending" && (
                          <button onClick={() => setCancelId(b._id)} className="btn btn-ghost btn-xs h-8 text-error"><X size={15} /> Cancel</button>
                        )}
                        {b.status === "Completed" && b.paymentStatus !== "Paid" && <PayButton bookingId={b._id} size="xs" />}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : payments.loading ? <TableSkeleton cols={5} /> : payments.error ? <ErrorState message={payments.error} onRetry={payments.reload} /> : (payments.data.items.length === 0 ? (
        <EmptyState icon={History} title="No payments yet" message="Payments appear here after you pay for a completed event." />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Transaction ID</th><th>Package</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {payments.data.items.map((t) => (
                <tr key={t._id}>
                  <td className="font-mono text-xs">{t.transactionId}</td>
                  <td>{t.packageName}</td>
                  <td className="font-semibold">{currency(t.amount)}</td>
                  <td><span className={`badge badge-sm font-semibold ${t.status === "Paid" ? "badge-success" : t.status === "Failed" ? "badge-error" : "badge-warning"}`}>{t.status}</span></td>
                  <td className="whitespace-nowrap">{formatDateTime(t.paidAt || t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      <ConfirmDialog
        open={!!cancelId}
        title="Cancel this booking request?"
        message="The caterer will be notified. You can only cancel while the request is still pending."
        confirmLabel="Yes, cancel booking"
        busy={busy}
        onConfirm={cancel}
        onCancel={() => setCancelId(null)}
      />
    </>
  );
}
