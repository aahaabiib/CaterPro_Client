"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { authClient, useSession } from "@/lib/auth-client";
import { Field } from "@/components/Form";
import { PageHeader, Spinner } from "@/components/ui";
import { Avatar } from "@/components/Navbar";

/** Used by both customer and manager profile pages. `business` adds the business fields. */
export default function ProfileForm({ business = false }) {
  const { data: session } = useSession();
  const user = session?.user;
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [pw, setPw] = useState({ current: "", next: "" });
  const [pwBusy, setPwBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    api.get("/users/me").then((me) =>
      setForm({
        name: user.name || "",
        image: user.image || "",
        phone: me.profile.phone || "",
        address: me.profile.address || "",
        businessName: me.profile.businessName || "",
        description: me.profile.description || "",
        businessImage: me.profile.businessImage || "",
      })
    ).catch((e) => toast.error(e.message));
  }, [user]);

  if (!form) return <Spinner label="Loading profile…" />;
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    const er = {};
    if (form.name.trim().length < 2) er.name = "Name is required";
    if (form.image && !/^https?:\/\//.test(form.image)) er.image = "Enter a valid image URL";
    if (business && form.businessName.trim().length < 2) er.businessName = "Business name is required";
    if (business && form.businessImage && !/^https?:\/\//.test(form.businessImage)) er.businessImage = "Enter a valid image URL";
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const { error } = await authClient.updateUser({ name: form.name.trim(), image: form.image.trim() || null });
      if (error) throw new Error(error.message);
      const body = { phone: form.phone, address: form.address };
      if (business) Object.assign(body, { businessName: form.businessName, description: form.description, businessImage: form.businessImage });
      await api.put("/users/me/profile", body);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.message || "Update failed");
    } finally {
      setBusy(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pw.next.length < 8) return toast.error("New password must be at least 8 characters");
    setPwBusy(true);
    const { error } = await authClient.changePassword({ currentPassword: pw.current, newPassword: pw.next, revokeOtherSessions: true });
    setPwBusy(false);
    if (error) return toast.error(error.message || "Could not change password");
    toast.success("Password changed");
    setPw({ current: "", next: "" });
  };

  return (
    <>
      <PageHeader title={business ? "Business Profile" : "My Profile"} subtitle="Keep your details up to date." />
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <form onSubmit={save} className="card-surface space-y-4 p-6" noValidate>
          <div className="flex items-center gap-4">
            <Avatar user={{ name: form.name, image: form.image }} size={64} />
            <div>
              <p className="font-semibold text-secondary">{form.name}</p>
              <p className="text-sm text-base-content/60">{user.email}</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="name" label="Full name" error={errors.name}><input id="name" className="input input-bordered w-full" value={form.name} onChange={set("name")} /></Field>
            <Field id="phone" label="Contact number"><input id="phone" className="input input-bordered w-full" value={form.phone} onChange={set("phone")} /></Field>
          </div>
          <Field id="image" label="Profile image URL" error={errors.image}><input id="image" className="input input-bordered w-full" value={form.image} onChange={set("image")} placeholder="https://…" /></Field>
          <Field id="address" label="Address"><input id="address" className="input input-bordered w-full" value={form.address} onChange={set("address")} /></Field>

          {business && (
            <>
              <div className="divider text-xs uppercase tracking-wide">Business</div>
              <Field id="businessName" label="Business name" error={errors.businessName}><input id="businessName" className="input input-bordered w-full" value={form.businessName} onChange={set("businessName")} /></Field>
              <Field id="description" label="Business description"><textarea id="description" rows={3} className="textarea textarea-bordered w-full" value={form.description} onChange={set("description")} /></Field>
              <Field id="businessImage" label="Business image URL" error={errors.businessImage}><input id="businessImage" className="input input-bordered w-full" value={form.businessImage} onChange={set("businessImage")} placeholder="https://…" /></Field>
            </>
          )}
          <button className="btn btn-primary" disabled={busy}>{busy && <span className="loading loading-spinner loading-sm" />} Save changes</button>
        </form>

        <form onSubmit={changePassword} className="card-surface h-fit space-y-4 p-6">
          <h2 className="text-lg font-semibold text-secondary">Change password</h2>
          <Field id="cur" label="Current password"><input id="cur" type="password" autoComplete="current-password" className="input input-bordered w-full" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></Field>
          <Field id="new" label="New password"><input id="new" type="password" autoComplete="new-password" className="input input-bordered w-full" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></Field>
          <button className="btn btn-secondary" disabled={pwBusy || !pw.current || !pw.next}>{pwBusy && <span className="loading loading-spinner loading-sm" />} Update password</button>
          <p className="text-xs text-base-content/60">Google sign-in accounts have no password to change.</p>
        </form>
      </div>
    </>
  );
}
