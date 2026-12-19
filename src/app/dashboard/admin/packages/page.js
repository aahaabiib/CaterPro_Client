"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff, List, Pencil, Search, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { ConfirmDialog, EmptyState, ErrorState, Modal, PageHeader, TableSkeleton } from "@/components/ui";
import PackageForm from "@/components/dashboard/PackageForm";
import { currency, fallbackImage } from "@/lib/utils";

export default function AdminPackages() {
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setSearch(q.trim()), 350);
    return () => clearTimeout(t);
  }, [q]);

  const cats = useApi("/categories", undefined, { auth: false });
  const { data, loading, error, reload } = useApi("/packages/admin/all", { search, category, status });
  const [view, setView] = useState(null);
  const [edit, setEdit] = useState(null);
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);

  const act = async (fn, msg) => {
    try {
      await fn();
      toast.success(msg);
      reload();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const remove = async () => {
    setBusy(true);
    await act(() => api.delete(`/packages/${del._id}`), "Package removed");
    setBusy(false);
    setDel(null);
  };

  return (
    <>
      <PageHeader title="All Packages" subtitle="Moderate packages, control visibility and choose which are featured on the home page." />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <label className="input input-bordered flex h-11 items-center gap-2 bg-base-100"><Search size={17} className="text-base-content/50" /><input className="grow" placeholder="Search packages…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search packages" /></label>
        <select className="select select-bordered h-11 w-full" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category"><option value="">All categories</option>{(cats.data?.items || []).map((c) => <option key={c._id}>{c.name}</option>)}</select>
        <select className="select select-bordered h-11 w-full" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Visibility"><option value="">Any visibility</option><option value="active">Visible</option><option value="hidden">Hidden</option></select>
      </div>

      {loading ? <TableSkeleton cols={6} /> : error ? <ErrorState message={error} onRetry={reload} /> : data.items.length === 0 ? <EmptyState title="No packages found" message="Adjust your filters." /> : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Package</th><th>Manager</th><th>Category</th><th>Price</th><th>Visibility</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {data.items.map((p) => (
                <tr key={p._id} className="hover">
                  <td><div className="flex min-w-48 items-center gap-3">{/* eslint-disable-next-line @next/next/no-img-element */}
<img src={p.image || fallbackImage} alt="" className="h-12 w-12 rounded-lg object-cover" /><span className="font-semibold text-secondary">{p.name}</span></div></td>
                  <td className="whitespace-nowrap">{p.managerName}</td>
                  <td className="whitespace-nowrap">{p.category}</td>
                  <td className="whitespace-nowrap font-semibold">{currency(p.pricePerPerson)}</td>
                  <td><span className={`badge badge-sm font-semibold ${p.isActive ? "badge-success" : "badge-neutral"}`}>{p.isActive ? "Visible" : "Hidden"}</span></td>
                  <td>
                    <div className="flex justify-end gap-0.5">
                      <button className="btn btn-ghost btn-xs h-8" title="View menu" onClick={() => setView(p)}><List size={15} /></button>
                      <button className={`btn btn-ghost btn-xs h-8 ${p.isFeatured ? "text-accent" : ""}`} title={p.isFeatured ? "Remove from featured" : "Feature on home page"} onClick={() => act(() => api.patch(`/packages/${p._id}/featured`, { isFeatured: !p.isFeatured }), p.isFeatured ? "Removed from featured" : "Package featured")}><Star size={15} fill={p.isFeatured ? "currentColor" : "none"} /></button>
                      <button className="btn btn-ghost btn-xs h-8" title={p.isActive ? "Hide" : "Show"} onClick={() => act(() => api.patch(`/packages/${p._id}/visibility`, { isActive: !p.isActive }), p.isActive ? "Package hidden" : "Package visible")}>{p.isActive ? <EyeOff size={15} /> : <Eye size={15} />}</button>
                      <button className="btn btn-ghost btn-xs h-8" title="Edit" onClick={() => setEdit(p)}><Pencil size={15} /></button>
                      <button className="btn btn-ghost btn-xs h-8 text-error" title="Remove" onClick={() => setDel(p)}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!view} onClose={() => setView(null)} title={view?.name || ""} wide>
        {view && (
          <div className="space-y-3 text-sm">
            <p className="text-base-content/75">{view.description}</p>
            <ul className="grid gap-2 sm:grid-cols-2">{view.menuItems.map((m) => <li key={m.id} className="rounded-lg bg-base-200 px-3 py-2"><span className="font-semibold text-secondary">{m.name}</span> <span className="badge badge-xs badge-ghost">{m.category}</span><span className="block text-xs text-base-content/65">{m.description}</span></li>)}</ul>
          </div>
        )}
      </Modal>
      <Modal open={!!edit} onClose={() => setEdit(null)} title="Edit package" wide>{edit && <PackageForm initial={edit} onCancel={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />}</Modal>
      <ConfirmDialog open={!!del} title="Remove this package?" message="Use this for inappropriate or misleading packages. Packages with bookings are hidden and their booking history is preserved." confirmLabel="Remove package" busy={busy} onConfirm={remove} onCancel={() => setDel(null)} />
    </>
  );
}
