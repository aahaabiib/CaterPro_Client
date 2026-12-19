"use client";

import { useEffect, useState } from "react";
import { Ban, Eye, Flag, Search } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { ConfirmDialog, EmptyState, ErrorState, PageHeader, TableSkeleton } from "@/components/ui";
import { PaymentBadge, StatusBadge } from "@/components/dashboard/BookingBits";
import BookingDetailModal from "@/components/dashboard/BookingDetailModal";
import { currency, formatDate } from "@/lib/utils";

const STATUSES = ["Pending", "Confirmed", "Preparation", "In Progress", "Completed", "Rejected", "Cancelled"];

export default function AdminBookings() {
  const [q, setQ] = useState("");
  const [f, setF] = useState({ search: "", managerId: "", status: "", paymentStatus: "", from: "", to: "" });
  useEffect(() => {
    const t = setTimeout(() => setF((x) => ({ ...x, search: q.trim() })), 350);
    return () => clearTimeout(t);
  }, [q]);

  const managers = useApi("/users/admin/managers");
  const { data, loading, error, reload } = useApi("/bookings/admin/all", f);
  const [view, setView] = useState(null);
  const [cancel, setCancel] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));

  const flag = async (b) => {
    try {
      await api.patch(`/bookings/${b._id}/flag`, { flagged: !b.flagged, note: b.flagged ? "" : "Flagged by admin for review" });
      toast.success(b.flagged ? "Flag removed" : "Booking flagged for review");
      reload();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const doCancel = async () => {
    setBusy(true);
    try {
      const r = await api.patch(`/bookings/${cancel._id}/admin-cancel`);
      toast.success(r.message);
      reload();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
      setCancel(null);
    }
  };

  return (
    <>
      <PageHeader title="All Bookings" subtitle="Monitor bookings across the platform and handle reported or suspicious activity." />
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <label className="input input-bordered flex h-11 items-center gap-2 bg-base-100 xl:col-span-2"><Search size={17} className="text-base-content/50" /><input className="grow" placeholder="Customer name…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search by customer name" /></label>
        <select className="select select-bordered h-11 w-full" value={f.managerId} onChange={set("managerId")} aria-label="Manager"><option value="">All managers</option>{(managers.data?.items || []).map((m) => <option key={m._id} value={m._id}>{m.businessName || m.name}</option>)}</select>
        <select className="select select-bordered h-11 w-full" value={f.status} onChange={set("status")} aria-label="Booking status"><option value="">Any status</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <select className="select select-bordered h-11 w-full" value={f.paymentStatus} onChange={set("paymentStatus")} aria-label="Payment status"><option value="">Any payment</option>{["Pending", "Paid", "Failed", "Refunded"].map((s) => <option key={s}>{s}</option>)}</select>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-3 xl:col-span-6">
          <label className="flex items-center gap-2 text-sm font-semibold text-secondary">Event from <input type="date" className="input input-bordered h-10" value={f.from} onChange={set("from")} /></label>
          <label className="flex items-center gap-2 text-sm font-semibold text-secondary">to <input type="date" className="input input-bordered h-10" value={f.to} onChange={set("to")} /></label>
        </div>
      </div>

      {loading ? <TableSkeleton cols={8} /> : error ? <ErrorState message={error} onRetry={reload} /> : data.items.length === 0 ? <EmptyState title="No bookings match" message="Adjust the filters." /> : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Customer</th><th>Package</th><th>Manager</th><th>Event date</th><th>Total</th><th>Status</th><th>Payment</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {data.items.map((b) => (
                <tr key={b._id} className={`hover ${b.flagged ? "bg-error/5" : ""}`}>
                  <td className="whitespace-nowrap font-semibold text-secondary">{b.customerName}{b.flagged && <span className="badge badge-error badge-xs ml-2">Flagged</span>}</td>
                  <td className="min-w-36">{b.packageSnapshot.name}</td>
                  <td className="whitespace-nowrap">{b.managerName}</td>
                  <td className="whitespace-nowrap">{formatDate(b.eventDate)}</td>
                  <td className="whitespace-nowrap font-semibold">{currency(b.totalAmount)}</td>
                  <td><StatusBadge status={b.status} /></td>
                  <td><PaymentBadge booking={b} /></td>
                  <td>
                    <div className="flex justify-end gap-0.5">
                      <button className="btn btn-ghost btn-xs h-8" title="View" onClick={() => setView(b)}><Eye size={15} /></button>
                      <button className={`btn btn-ghost btn-xs h-8 ${b.flagged ? "text-error" : ""}`} title={b.flagged ? "Remove flag" : "Flag as suspicious / reported"} onClick={() => flag(b)}><Flag size={15} fill={b.flagged ? "currentColor" : "none"} /></button>
                      {["Pending", "Confirmed"].includes(b.status) && b.paymentStatus !== "Paid" && <button className="btn btn-ghost btn-xs h-8 text-error" title="Cancel booking" onClick={() => setCancel(b)}><Ban size={15} /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <BookingDetailModal booking={view} onClose={() => setView(null)} />
      <ConfirmDialog open={!!cancel} title="Cancel this booking?" message="Use this for fraudulent or inappropriate bookings. Both the customer and the caterer will be affected." confirmLabel="Cancel booking" busy={busy} onConfirm={doCancel} onCancel={() => setCancel(null)} />
    </>
  );
}
