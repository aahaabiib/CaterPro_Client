"use client";

import { useEffect, useState } from "react";
import { Eye, Search, Users } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { ConfirmDialog, EmptyState, ErrorState, Modal, PageHeader, TableSkeleton } from "@/components/ui";
import { InfoRow, StatusBadge } from "@/components/dashboard/BookingBits";
import { formatDate } from "@/lib/utils";

export default function AdminCustomers() {
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setSearch(q.trim()), 350);
    return () => clearTimeout(t);
  }, [q]);

  const { data, loading, error, reload } = useApi("/users/admin/customers", { search });
  const [view, setView] = useState(null);
  const detail = useApi(view ? `/users/admin/${view._id}` : null, undefined, { enabled: !!view });
  const [change, setChange] = useState(null); // { user, role }
  const [busy, setBusy] = useState(false);

  const apply = async () => {
    setBusy(true);
    try {
      const r = await api.patch(`/users/admin/${change.user._id}/role`, { role: change.role });
      toast.success(r.message);
      setChange(null);
      reload();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Customers" subtitle="Search customers and promote them to Manager or Admin when needed." />
      <label className="input input-bordered mb-5 flex h-11 max-w-md items-center gap-2 bg-base-100">
        <Search size={17} className="text-base-content/50" />
        <input className="grow" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email…" aria-label="Search customers" />
      </label>

      {loading ? <TableSkeleton cols={5} /> : error ? <ErrorState message={error} onRetry={reload} /> : data.items.length === 0 ? (
        <EmptyState icon={Users} title="No customers found" message={search ? "Try a different search." : "Registered customers will appear here."} />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Change role</th><th className="text-right">Details</th></tr></thead>
            <tbody>
              {data.items.map((u) => (
                <tr key={u._id} className="hover">
                  <td className="font-semibold text-secondary">{u.name}</td>
                  <td>{u.email}</td>
                  <td className="whitespace-nowrap">{formatDate(u.createdAt)}</td>
                  <td>
                    <select className="select select-bordered select-sm w-36" value={u.role} aria-label={`Role for ${u.name}`} onChange={(e) => e.target.value !== u.role && setChange({ user: u, role: e.target.value })}>
                      <option value="customer">Customer</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="text-right"><button className="btn btn-ghost btn-xs h-8" onClick={() => setView(u)}><Eye size={15} /> View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!view} onClose={() => setView(null)} title="Customer details" wide>
        {view && (
          <div className="space-y-4">
            <dl>
              <InfoRow label="Name">{view.name}</InfoRow>
              <InfoRow label="Email">{view.email}</InfoRow>
              <InfoRow label="Joined">{formatDate(view.createdAt)}</InfoRow>
              <InfoRow label="Phone">{detail.data?.profile?.phone || "—"}</InfoRow>
              <InfoRow label="Address">{detail.data?.profile?.address || "—"}</InfoRow>
            </dl>
            <h4 className="font-semibold text-secondary">Bookings ({detail.data?.bookings?.length ?? "…"})</h4>
            <ul className="max-h-48 space-y-1 overflow-y-auto text-sm">
              {(detail.data?.bookings || []).map((b) => <li key={b._id} className="flex items-center justify-between gap-2 rounded bg-base-200 px-3 py-1.5"><span className="truncate">{b.packageSnapshot.name} · {formatDate(b.eventDate)}</span><StatusBadge status={b.status} /></li>)}
            </ul>
          </div>
        )}
      </Modal>

      <ConfirmDialog open={!!change} danger={change?.role === "admin"} title={`Change role to ${change?.role}?`} message={`${change?.user.name} will ${change?.role === "admin" ? "gain FULL platform control." : change?.role === "manager" ? "be able to publish packages and manage bookings." : "become a regular customer."} They may need to log in again.`} confirmLabel="Change role" busy={busy} onConfirm={apply} onCancel={() => { setChange(null); reload(); }} />
    </>
  );
}
