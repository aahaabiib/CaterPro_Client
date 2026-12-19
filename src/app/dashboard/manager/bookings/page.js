"use client";

import { useState } from "react";
import { Check, Eye, Inbox, X } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { ConfirmDialog, EmptyState, ErrorState, PageHeader, TableSkeleton } from "@/components/ui";
import { PaymentBadge, StatusBadge } from "@/components/dashboard/BookingBits";
import BookingDetailModal from "@/components/dashboard/BookingDetailModal";
import { currency, formatDate } from "@/lib/utils";

const FILTERS = ["", "Pending", "Confirmed", "Rejected", "Cancelled"];

export default function ManagerBookings() {
  const [status, setStatus] = useState("");
  const { data, loading, error, reload } = useApi("/bookings/manager/requests", { status });
  const [view, setView] = useState(null);
  const [reject, setReject] = useState(null);
  const [busy, setBusy] = useState(false);

  const decide = async (id, decision) => {
    setBusy(true);
    try {
      const r = await api.patch(`/bookings/${id}/decision`, { decision });
      toast.success(r.message);
      setReject(null);
      reload();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Booking Requests" subtitle="Accept or reject requests based on your availability. Package prices are fixed." />
      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f || "all"} onClick={() => setStatus(f)} className={`btn btn-sm h-9 ${status === f ? "btn-secondary" : "btn-outline"}`}>{f || "All"}</button>
        ))}
      </div>

      {loading ? <TableSkeleton cols={8} /> : error ? <ErrorState message={error} onRetry={reload} /> : data.items.length === 0 ? (
        <EmptyState icon={Inbox} title="No booking requests" message="Requests from customers will appear here." />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Customer</th><th>Event</th><th>Date</th><th>Location</th><th>Guests</th><th>Package</th><th>Total</th><th>Status</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {data.items.map((b) => (
                <tr key={b._id} className="hover">
                  <td className="whitespace-nowrap font-semibold text-secondary">{b.customerName}</td>
                  <td className="whitespace-nowrap">{b.eventType}</td>
                  <td className="whitespace-nowrap">{formatDate(b.eventDate)}</td>
                  <td className="max-w-48 truncate" title={b.location}>{b.location}</td>
                  <td>{b.guestCount}</td>
                  <td className="min-w-36">{b.packageSnapshot.name}</td>
                  <td className="whitespace-nowrap font-semibold">{currency(b.totalAmount)}</td>
                  <td><StatusBadge status={b.status} /></td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button className="btn btn-ghost btn-xs h-8" onClick={() => setView(b)}><Eye size={15} /> View</button>
                      {b.status === "Pending" && (
                        <>
                          <button className="btn btn-success btn-xs h-8" disabled={busy} onClick={() => decide(b._id, "accept")}><Check size={15} /> Accept</button>
                          <button className="btn btn-outline btn-error btn-xs h-8" onClick={() => setReject(b)}><X size={15} /> Reject</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <BookingDetailModal booking={view} onClose={() => setView(null)} />
      <ConfirmDialog open={!!reject} title="Reject this request?" message={`${reject?.customerName} will be notified that you cannot cater this event.`} confirmLabel="Reject request" busy={busy} onConfirm={() => decide(reject._id, "reject")} onCancel={() => setReject(null)} />
    </>
  );
}
