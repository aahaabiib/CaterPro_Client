"use client";

import { useState } from "react";
import { CalendarClock, Eye } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { ConfirmDialog, EmptyState, ErrorState, PageHeader, TableSkeleton } from "@/components/ui";
import { PaymentBadge, StatusBadge } from "@/components/dashboard/BookingBits";
import BookingDetailModal from "@/components/dashboard/BookingDetailModal";
import { currency, formatDate } from "@/lib/utils";

const NEXT = { Confirmed: "Preparation", Preparation: "In Progress", "In Progress": "Completed" };
const TABS = [["all", "All"], ["upcoming", "Upcoming"], ["ongoing", "Ongoing"], ["completed", "Completed"]];

const group = (b) => (b.status === "Completed" ? "completed" : b.status === "In Progress" ? "ongoing" : "upcoming");

export default function ManagerEvents() {
  const { data, loading, error, reload } = useApi("/bookings/manager/events");
  const [tab, setTab] = useState("all");
  const [view, setView] = useState(null);
  const [step, setStep] = useState(null); // { booking, next }
  const [busy, setBusy] = useState(false);

  const advance = async () => {
    setBusy(true);
    try {
      const r = await api.patch(`/bookings/${step.booking._id}/progress`, { status: step.next });
      toast.success(r.message);
      setStep(null);
      reload();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const items = (data?.items || []).filter((b) => tab === "all" || group(b) === tab);

  return (
    <>
      <PageHeader title="Confirmed Events" subtitle="Move each event through Preparation, In Progress and Completed. Marking Completed opens payment for the customer." />
      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`btn btn-sm h-9 ${tab === k ? "btn-secondary" : "btn-outline"}`}>{l}</button>)}
      </div>

      {loading ? <TableSkeleton cols={8} /> : error ? <ErrorState message={error} onRetry={reload} /> : items.length === 0 ? (
        <EmptyState icon={CalendarClock} title="No events here" message="Accepted bookings appear here as events." />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Customer</th><th>Date</th><th>Location</th><th>Guests</th><th>Package</th><th>Total</th><th>Progress</th><th>Payment</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {items.map((b) => (
                <tr key={b._id} className="hover">
                  <td className="whitespace-nowrap font-semibold text-secondary">{b.customerName}<span className="block text-xs font-normal text-base-content/60">{b.contactPhone}</span></td>
                  <td className="whitespace-nowrap">{formatDate(b.eventDate)}</td>
                  <td className="max-w-44 truncate" title={b.location}>{b.location}</td>
                  <td>{b.guestCount}</td>
                  <td className="min-w-32">{b.packageSnapshot.name}</td>
                  <td className="whitespace-nowrap font-semibold">{currency(b.totalAmount)}</td>
                  <td><StatusBadge status={b.status} /></td>
                  <td><PaymentBadge booking={b} /></td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button className="btn btn-ghost btn-xs h-8" onClick={() => setView(b)}><Eye size={15} /></button>
                      {NEXT[b.status] && (
                        <button className="btn btn-primary btn-xs h-8 whitespace-nowrap" onClick={() => setStep({ booking: b, next: NEXT[b.status] })}>Mark {NEXT[b.status]}</button>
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
      <ConfirmDialog
        open={!!step}
        danger={false}
        title={`Mark as ${step?.next}?`}
        message={step?.next === "Completed" ? "The customer will be able to pay the full amount. This cannot be undone." : "The customer will be notified of this progress update."}
        confirmLabel={`Mark ${step?.next}`}
        busy={busy}
        onConfirm={advance}
        onCancel={() => setStep(null)}
      />
    </>
  );
}
