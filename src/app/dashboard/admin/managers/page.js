"use client";

import { useState } from "react";
import { Eye, Plus, Power } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { ConfirmDialog, EmptyState, ErrorState, Modal, PageHeader, TableSkeleton } from "@/components/ui";
import { Field } from "@/components/Form";
import { InfoRow, StatusBadge } from "@/components/dashboard/BookingBits";
import { currency, formatDate } from "@/lib/utils";

function ManagerDetail({ id }) {
  const { data, loading, error } = useApi(`/users/admin/${id}`);
  if (loading) return <div className="py-8 text-center"><span className="loading loading-spinner" /></div>;
  if (error) return <p className="text-error">{error}</p>;
  return (
    <div className="space-y-5">
      <dl>
        <InfoRow label="Name">{data.user.name}</InfoRow>
        <InfoRow label="Email">{data.user.email}</InfoRow>
        <InfoRow label="Business">{data.profile.businessName || "—"}</InfoRow>
        <InfoRow label="Phone">{data.profile.phone || "—"}</InfoRow>
        <InfoRow label="Address">{data.profile.address || "—"}</InfoRow>
      </dl>
      <div>
        <h4 className="mb-2 font-semibold text-secondary">Packages ({data.packages.length})</h4>
        {data.packages.length === 0 ? <p className="text-sm text-base-content/60">None</p> : (
          <ul className="space-y-1 text-sm">{data.packages.map((p) => <li key={p._id} className="flex justify-between rounded bg-base-200 px-3 py-1.5"><span>{p.name}</span><span>{currency(p.pricePerPerson)}</span></li>)}</ul>
        )}
      </div>
      <div>
        <h4 className="mb-2 font-semibold text-secondary">Recent bookings ({data.bookings.length})</h4>
        {data.bookings.length === 0 ? <p className="text-sm text-base-content/60">None</p> : (
          <ul className="max-h-48 space-y-1 overflow-y-auto text-sm">{data.bookings.map((b) => <li key={b._id} className="flex items-center justify-between gap-2 rounded bg-base-200 px-3 py-1.5"><span className="truncate">{b.customerName} · {formatDate(b.eventDate)}</span><StatusBadge status={b.status} /></li>)}</ul>
        )}
      </div>
    </div>
  );
}

export default function AdminManagers() {
  const { data, loading, error, reload } = useApi("/users/admin/managers");
  const [add, setAdd] = useState(false);
  const [form, setForm] = useState({ email: "", businessName: "" });
  const [view, setView] = useState(null);
  const [toggle, setToggle] = useState(null);
  const [busy, setBusy] = useState(false);

  const authorize = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return toast.error("Enter a valid email");
    setBusy(true);
    try {
      const body = { email: form.email };
      if (form.businessName.trim()) body.businessName = form.businessName.trim();
      const r = await api.post("/users/admin/managers", body);
      toast.success(r.message);
      setAdd(false);
      setForm({ email: "", businessName: "" });
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const doToggle = async () => {
    setBusy(true);
    try {
      const r = await api.patch(`/users/admin/${toggle._id}/active`, { isActive: !toggle.isActive });
      toast.success(r.message);
      setToggle(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Catering Managers" subtitle="Authorize registered users as managers and control their access." action={<button className="btn btn-primary btn-sm h-10" onClick={() => setAdd(true)}><Plus size={16} /> Authorize manager</button>} />

      {loading ? <TableSkeleton cols={6} /> : error ? <ErrorState message={error} onRetry={reload} /> : data.items.length === 0 ? (
        <EmptyState title="No catering managers yet" message="Authorize a registered user to let them publish packages." action={<button className="btn btn-primary btn-sm" onClick={() => setAdd(true)}>Authorize manager</button>} />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Manager</th><th>Business</th><th>Packages</th><th>Bookings</th><th>Status</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {data.items.map((m) => (
                <tr key={m._id} className="hover">
                  <td><p className="font-semibold text-secondary">{m.name}</p><p className="text-xs text-base-content/60">{m.email}</p></td>
                  <td>{m.businessName || "—"}</td>
                  <td>{m.packages}</td>
                  <td>{m.bookings}</td>
                  <td><span className={`badge badge-sm font-semibold ${m.isActive ? "badge-success" : "badge-neutral"}`}>{m.isActive ? "Active" : "Deactivated"}</span></td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button className="btn btn-ghost btn-xs h-8" onClick={() => setView(m)}><Eye size={15} /> View</button>
                      <button className={`btn btn-xs h-8 ${m.isActive ? "btn-outline btn-error" : "btn-success"}`} onClick={() => setToggle(m)}><Power size={14} /> {m.isActive ? "Deactivate" : "Activate"}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={add} onClose={() => setAdd(false)} title="Authorize a catering manager">
        <form onSubmit={authorize} className="space-y-4" noValidate>
          <p className="text-sm text-base-content/70">The person must already have a CaterPro account. Their role will be upgraded to Catering Manager.</p>
          <Field id="m-email" label="Registered email"><input id="m-email" type="email" className="input input-bordered w-full" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          <Field id="m-biz" label="Business name (optional)"><input id="m-biz" className="input input-bordered w-full" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} /></Field>
          <div className="flex justify-end gap-2"><button type="button" className="btn btn-ghost" onClick={() => setAdd(false)}>Cancel</button><button className="btn btn-primary" disabled={busy}>{busy && <span className="loading loading-spinner loading-sm" />} Authorize</button></div>
        </form>
      </Modal>

      <Modal open={!!view} onClose={() => setView(null)} title="Manager details" wide>{view && <ManagerDetail id={view._id} />}</Modal>

      <ConfirmDialog open={!!toggle} danger={!!toggle?.isActive} title={toggle?.isActive ? "Deactivate this manager?" : "Activate this manager?"} message={toggle?.isActive ? "They will be signed out, unable to log in, and their packages will be hidden." : "They will be able to log in again. Their packages stay hidden until they make them visible."} confirmLabel={toggle?.isActive ? "Deactivate" : "Activate"} busy={busy} onConfirm={doToggle} onCancel={() => setToggle(null)} />
    </>
  );
}
