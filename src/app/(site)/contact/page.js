"use client";

import { useState } from "react";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Field } from "@/components/Form";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (ev) => {
    ev.preventDefault();
    const er = {};
    if (form.name.trim().length < 2) er.name = "Enter your name";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) er.email = "Enter a valid email";
    if (form.message.trim().length < 10) er.message = "Message must be at least 10 characters";
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const r = await api.post("/public/contact", form, { auth: false });
      toast.success(r.message);
      setForm({ name: "", email: "", message: "" });
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const info = [
    [MapPin, "Visit us", "House 12, Road 5, Rajpara, Rajshahi-6000, Bangladesh"],
    [Phone, "Call us", "+880 1303-514238"],
    [Mail, "Email us", "aahaabiib@gmail.com"],
    [Clock, "Support hours", "Sat – Thu, 9:00 AM – 8:00 PM"],
  ];

  return (
    <>
      <section className="border-b border-base-300 bg-base-100">
        <div className="container-x py-12">
          <p className="eyebrow mb-2">Contact</p>
          <h1 className="section-title">We&apos;d love to hear from you</h1>
          <p className="mt-3 max-w-xl text-base-content/70">Questions about a booking or want to join as a catering partner? Send us a message.</p>
        </div>
      </section>
      <div className="container-x grid gap-10 py-12 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          {info.map(([Icon, title, text]) => (
            <div key={title} className="card-surface flex items-start gap-4 p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={20} /></span>
              <div>
                <p className="font-semibold text-secondary">{title}</p>
                <p className="text-sm text-base-content/70">{text}</p>
              </div>
            </div>
          ))}
        </div>
        <form onSubmit={submit} className="card-surface space-y-4 p-6 sm:p-8" noValidate>
          <Field id="name" label="Your name" error={errors.name}>
            <input id="name" className="input input-bordered w-full" value={form.name} onChange={set("name")} />
          </Field>
          <Field id="email" label="Email" error={errors.email}>
            <input id="email" type="email" className="input input-bordered w-full" value={form.email} onChange={set("email")} />
          </Field>
          <Field id="message" label="Message" error={errors.message}>
            <textarea id="message" rows={5} className="textarea textarea-bordered w-full" value={form.message} onChange={set("message")} />
          </Field>
          <button className="btn btn-primary w-full sm:w-auto sm:min-w-44" disabled={busy}>
            {busy && <span className="loading loading-spinner loading-sm" />} Send Message
          </button>
        </form>
      </div>
    </>
  );
}
