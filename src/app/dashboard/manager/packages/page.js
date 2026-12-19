"use client";

import { useState } from "react";
import { Eye, EyeOff, List, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { ConfirmDialog, EmptyState, ErrorState, Modal, PageHeader, TableSkeleton } from "@/components/ui";
import PackageForm from "@/components/dashboard/PackageForm";
import { currency, fallbackImage } from "@/lib/utils";

export default function ManagerPackages() {
  const { data, loading, error, reload } = useApi("/packages/mine/list");
  const [editing, setEditing] = useState(null); // null | {} (new) | package
  const [menuFor, setMenuFor] = useState(null);
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    setBusy(true);
    try {
      const r = await api.delete(`/packages/${del._id}`);
      toast.success(r.message);
      setDel(null);
      reload();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (p) => {
    try {
      await api.patch(`/packages/${p._id}/visibility`, { isActive: !p.isActive });
      toast.success(p.isActive ? "Package hidden" : "Package is now visible");
      reload();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <>
      <PageHeader title="My Packages" subtitle="Create packages with their own menu items." action={<button className="btn btn-primary btn-sm h-10" onClick={() => setEditing({})}><Plus size={16} /> New package</button>} />

      {loading ? <TableSkeleton cols={6} /> : error ? <ErrorState message={error} onRetry={reload} /> : data.items.length === 0 ? (
        <EmptyState title="No packages yet" message="Create your first catering package to start receiving bookings." action={<button className="btn btn-primary btn-sm" onClick={() => setEditing({})}>Create package</button>} />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Package</th><th>Category</th><th>Price / person</th><th>Min guests</th><th>Menu</th><th>Status</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {data.items.map((p) => (
                <tr key={p._id} className="hover">
                  <td>
                    <div className="flex min-w-48 items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.image || fallbackImage} alt="" className="h-12 w-12 rounded-lg object-cover" />
                      <span className="font-semibold text-secondary">{p.name}</span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap">{p.category}</td>
                  <td className="whitespace-nowrap font-semibold">{currency(p.pricePerPerson)}</td>
                  <td>{p.minGuests}</td>
                  <td><button className="btn btn-ghost btn-xs" onClick={() => setMenuFor(p)}><List size={14} /> {p.menuItems.length} items</button></td>
                  <td><span className={`badge badge-sm font-semibold ${p.isActive ? "badge-success" : "badge-neutral"}`}>{p.isActive ? "Available" : "Hidden"}</span></td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button className="btn btn-ghost btn-xs h-8" onClick={() => toggle(p)} title={p.isActive ? "Hide" : "Show"}>{p.isActive ? <EyeOff size={15} /> : <Eye size={15} />}</button>
                      <button className="btn btn-ghost btn-xs h-8" onClick={() => setEditing(p)} title="Edit"><Pencil size={15} /></button>
                      <button className="btn btn-ghost btn-xs h-8 text-error" onClick={() => setDel(p)} title="Delete"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?._id ? "Edit package" : "Create package"} wide>
        {editing && <PackageForm initial={editing} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
      </Modal>

      <Modal open={!!menuFor} onClose={() => setMenuFor(null)} title={`Menu — ${menuFor?.name || ""}`}>
        <ul className="space-y-2">
          {menuFor?.menuItems.map((m) => (
            <li key={m.id} className="rounded-lg bg-base-200 px-3.5 py-2.5 text-sm">
              <div className="flex items-center justify-between gap-2"><span className="font-semibold text-secondary">{m.name}</span><span className="badge badge-sm badge-ghost">{m.category}</span></div>
              <p className="text-xs text-base-content/65">{m.description}</p>
            </li>
          ))}
        </ul>
      </Modal>

      <ConfirmDialog open={!!del} title="Delete this package?" message="If the package already has bookings it will be removed from the marketplace but its booking history is kept." confirmLabel="Delete package" busy={busy} onConfirm={remove} onCancel={() => setDel(null)} />
    </>
  );
}
