"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { ConfirmDialog, EmptyState, ErrorState, Modal, PageHeader, TableSkeleton } from "@/components/ui";
import { Field } from "@/components/Form";
import ImageUpload from "@/components/ImageUpload";

import { uploadImage } from "@/lib/uploadImage";

const blank = { name: "", description: "", image: "" };

export default function AdminCategories() {
  const { data, loading, error, reload } = useApi("/categories", undefined, { auth: false });
  const [form, setForm] = useState(null); // blank or category
  const [errors, setErrors] = useState({});
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    const er = {};
    if (form.name.trim().length < 2) er.name = "Name is required";
    if (form.description.trim().length < 5) er.description = "Description is required";
   if (!form.image) { er.image = "Please select a category image";}
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const image = await uploadImage(
  form.image
);

const body = {
  name: form.name,

  description: form.description,

  image,
};
      if (form._id) await api.put(`/categories/${form._id}`, body);
      else await api.post("/categories", body);
      toast.success(form._id ? "Category updated" : "Category created");
      setForm(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await api.delete(`/categories/${del._id}`);
      toast.success("Category deleted");
      setDel(null);
      reload();
    } catch (err) {
      toast.error(err.message);
      setDel(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Catering Categories" subtitle="Categories power the filters and the home page." action={<button className="btn btn-primary btn-sm h-10" onClick={() => { setErrors({}); setForm({ ...blank }); }}><Plus size={16} /> New category</button>} />

      {loading ? <TableSkeleton cols={4} /> : error ? <ErrorState message={error} onRetry={reload} /> : data.items.length === 0 ? (
        <EmptyState title="No categories yet" message="Create categories such as Wedding Catering or Corporate Catering." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {data.items.map((c) => (
            <article key={c._id} className="card-surface flex h-full flex-col overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.image} alt="" className="aspect-[16/9] w-full object-cover" />
              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-lg font-semibold text-secondary">{c.name}</h3>
                <p className="mt-1 line-clamp-2 flex-1 text-sm text-base-content/70">{c.description}</p>
                <div className="mt-4 flex gap-2">
                  <button className="btn btn-outline btn-secondary btn-sm h-9 flex-1" onClick={() => { setErrors({}); setForm(c); }}><Pencil size={14} /> Edit</button>
                  <button className="btn btn-outline btn-error btn-sm h-9" onClick={() => setDel(c)} aria-label={`Delete ${c.name}`}><Trash2 size={14} /></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?._id ? "Edit category" : "New category"}>
        {form && (
          <form onSubmit={save} className="space-y-4" noValidate>
            <Field id="c-name" label="Name" error={errors.name}><input id="c-name" className="input input-bordered w-full" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field id="c-desc" label="Description" error={errors.description}><textarea id="c-desc" rows={3} className="textarea textarea-bordered w-full" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>

            <ImageUpload
  label="Category Image"

  value={form.image}

  busy={busy}

  error={errors.image}

  onChange={(file) =>
    setForm((previous) => ({
      ...previous,

      image: file,
    }))
  }
/>

            <div className="flex justify-end gap-2"><button type="button" className="btn btn-ghost" onClick={() => setForm(null)}>Cancel</button><button className="btn btn-primary" disabled={busy}>{busy && <span className="loading loading-spinner loading-sm" />} Save</button></div>
          </form>
        )}
      </Modal>
      <ConfirmDialog open={!!del} title="Delete this category?" message="A category that still has packages cannot be deleted." confirmLabel="Delete" busy={busy} onConfirm={remove} onCancel={() => setDel(null)} />
    </>
  );
}
