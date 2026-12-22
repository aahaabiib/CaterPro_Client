"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { Field } from "@/components/Form";
import { FOOD_CATEGORIES } from "@/lib/utils";
import ImageUpload from "@/components/ImageUpload";

import { uploadImage } from "@/lib/uploadImage";

const emptyItem = () => ({ id: undefined, name: "", description: "", category: "Main Course", image: "" });

export default function PackageForm({ initial, onSaved, onCancel }) {
  const cats = useApi("/categories", undefined, { auth: false });
  const editing = !!initial?._id;
  const [form, setForm] = useState({
    name: initial?.name || "",
    shortDescription: initial?.shortDescription || "",
    description: initial?.description || "",
    category: initial?.category || "",
    image: initial?.image || "",
    pricePerPerson: initial?.pricePerPerson ?? "",
    minGuests: initial?.minGuests ?? "",
    additionalInfo: initial?.additionalInfo || "",
    isActive: initial?.isActive ?? true,
    menuItems: initial?.menuItems?.length ? initial.menuItems.map((m) => ({ ...m })) : [emptyItem()],
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setItem = (i, k, v) => setForm((f) => ({ ...f, menuItems: f.menuItems.map((m, idx) => (idx === i ? { ...m, [k]: v } : m)) }));

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 3) e.name = "Package name must be at least 3 characters";
    if (form.shortDescription.trim().length < 10) e.shortDescription = "Short description needs 10+ characters";
    if (form.description.trim().length < 30) e.description = "Description needs 30+ characters";
    if (!form.category) e.category = "Choose a category";
    if (!form.image) {e.image = "Please select a package image";}
    if (!(Number(form.pricePerPerson) > 0)) e.pricePerPerson = "Price must be greater than 0";
    if (!(Number.isInteger(Number(form.minGuests)) && Number(form.minGuests) >= 1)) e.minGuests = "Minimum guests must be 1 or more";
    if (form.menuItems.length === 0) e.menu = "Add at least one menu item";
    else if (form.menuItems.some((m) => m.name.trim().length < 2 || m.description.trim().length < 3)) e.menu = "Every menu item needs a name and description";
    
    setErrors(e);
    return !Object.keys(e).length;
  };

const submit = async (ev) => {
  ev.preventDefault();

  if (busy) return;

  if (!validate()) {
    return toast.error(
      "Please fix the highlighted fields"
    );
  }

  setBusy(true);

  try {
    // Upload Cover Image

    const image = await uploadImage(
      form.image
    );

    // Upload Menu Images

    const menuItems = [];

    for (const item of form.menuItems) {
      const menuImage = await uploadImage(
        item.image
      );

      menuItems.push({
        ...item,

        image: menuImage || "",
      });
    }

    // Prepare Request Body

    const body = {
      ...form,

      image,

      pricePerPerson: Number(
        form.pricePerPerson
      ),

      minGuests: Number(form.minGuests),

      menuItems,
    };

    // Create or Update Package

    if (editing) {
      await api.put(
        `/packages/${initial._id}`,
        body
      );
    } else {
      await api.post("/packages", body);
    }

    toast.success(
      editing
        ? "Package updated successfully"
        : "Package created successfully"
    );

    onSaved();

  } catch (error) {
    toast.error(
      error.message || "Package save failed"
    );

  } finally {
    setBusy(false);
  }
};

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="name" label="Package name" error={errors.name}><input id="name" className="input input-bordered w-full" value={form.name} onChange={set("name")} /></Field>
        <Field id="category" label="Catering category" error={errors.category}>
          <select id="category" className="select select-bordered w-full" value={form.category} onChange={set("category")}>
            <option value="">Select category</option>
            {(cats.data?.items || []).map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}
          </select>
        </Field>
        <Field id="price" label="Price per person (৳)" error={errors.pricePerPerson}><input id="price" type="number" min="1" className="input input-bordered w-full" value={form.pricePerPerson} onChange={set("pricePerPerson")} /></Field>
        <Field id="min" label="Minimum guests" error={errors.minGuests}><input id="min" type="number" min="1" className="input input-bordered w-full" value={form.minGuests} onChange={set("minGuests")} /></Field>
      </div>

      <ImageUpload
  label="Package Cover Image"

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

      <Field id="short" label="Short description" error={errors.shortDescription}><input id="short" maxLength={160} className="input input-bordered w-full" value={form.shortDescription} onChange={set("shortDescription")} /></Field>
      <Field id="desc" label="Full description" error={errors.description}><textarea id="desc" rows={4} className="textarea textarea-bordered w-full" value={form.description} onChange={set("description")} /></Field>
      <Field id="info" label="Additional information (optional)"><textarea id="info" rows={2} className="textarea textarea-bordered w-full" value={form.additionalInfo} onChange={set("additionalInfo")} /></Field>

      <fieldset className="rounded-xl border border-base-300 p-4">
        <legend className="px-2 text-sm font-bold text-secondary">Menu items ({form.menuItems.length})</legend>
        <div className="space-y-4">
          {form.menuItems.map((m, i) => (
            <div key={m.id || i} className="rounded-lg bg-base-200 p-3">
              <div className="grid gap-3 sm:grid-cols-[1.2fr_1fr_auto]">
                <input aria-label="Item name" className="input input-bordered w-full" placeholder="Item name" value={m.name} onChange={(e) => setItem(i, "name", e.target.value)} />
                <select aria-label="Food category" className="select select-bordered w-full" value={m.category} onChange={(e) => setItem(i, "category", e.target.value)}>
                  {FOOD_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
                <button type="button" className="btn btn-ghost btn-square text-error" aria-label="Remove menu item" onClick={() => setForm((f) => ({ ...f, menuItems: f.menuItems.filter((_, idx) => idx !== i) }))}><Trash2 size={17} /></button>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <input aria-label="Item description" className="input input-bordered w-full" placeholder="Short description" value={m.description} onChange={(e) => setItem(i, "description", e.target.value)} />

                <ImageUpload
  label="Menu Item Image (Optional)"

  value={m.image}

  busy={busy}

  onChange={(file) =>
    setItem(i, "image", file)
  }
/>

              </div>
            </div>
          ))}
        </div>
        {errors.menu && <p className="mt-2 text-xs font-medium text-error" role="alert">{errors.menu}</p>}
        <button type="button" className="btn btn-outline btn-secondary btn-sm mt-4" onClick={() => setForm((f) => ({ ...f, menuItems: [...f.menuItems, emptyItem()] }))} disabled={busy}><Plus size={16} /> Add menu item</button>
      </fieldset>

      <label className="flex cursor-pointer items-center gap-3">
        <input type="checkbox" className="toggle toggle-primary" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} />
        <span className="text-sm font-semibold">Visible to customers</span>
      </label>

      <div className="flex justify-end gap-2 border-t border-base-300 pt-4">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button className="btn btn-primary min-w-36" disabled={busy}>{busy && <span className="loading loading-spinner loading-sm" />} {editing ? "Save changes" : "Create package"}</button>
      </div>
    </form>
  );
}
