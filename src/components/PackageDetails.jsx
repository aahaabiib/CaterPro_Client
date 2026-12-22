"use client";
import {SavePackage} from "./Wishlist";

import { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Building2, Calculator, MapPin, Phone, Star, Users } from "lucide-react";
import { toast } from "sonner";
import { useApi } from "@/lib/useApi";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { currency, fallbackImage, FOOD_CATEGORIES, formatDate, tomorrowISO } from "@/lib/utils";
import { ErrorState, Modal, Spinner } from "./ui";

function Field({ id, label, error, children }) {
  return (
    <div className="form-control">
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-secondary">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs font-medium text-error" role="alert">{error}</p>}
    </div>
  );
}

function BookingForm({ pkg, onDone }) {
  const router = useRouter();
  const [form, setForm] = useState({
    eventType: pkg.category.replace(/ Catering$/, "") || "",
    eventDate: "",
    guestCount: pkg.minGuests,
    location: "",
    contactPhone: "",
    specialInstructions: "",
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (form.eventType.trim().length < 2) e.eventType = "Event type is required";
    if (!form.eventDate) e.eventDate = "Choose the event date";
    else if (form.eventDate < tomorrowISO()) e.eventDate = "Date must be tomorrow or later";
    const g = Number(form.guestCount);
    if (!Number.isInteger(g) || g < 1) e.guestCount = "Enter a valid guest count";
    else if (g < pkg.minGuests) e.guestCount = `Minimum ${pkg.minGuests} guests for this package`;
    if (form.location.trim().length < 5) e.location = "Enter the full event location";
    if (form.contactPhone.trim().length < 6) e.contactPhone = "Enter a contact number";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const estimate = Number(form.guestCount) > 0 ? Number(form.guestCount) * pkg.pricePerPerson : 0;

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setBusy(true);
    try {
      // only event details are sent — the backend reads the price from the database
      const b = await api.post("/bookings", {
        packageId: pkg._id,
        ...form,
        guestCount: Number(form.guestCount),
      });
      toast.success("Booking request sent! The caterer will review it shortly.");
      onDone?.();
      router.push(`/dashboard/customer/bookings/${b._id}`);
    } catch (err) {
      toast.error(err.message);
      if (err.details?.length) {
        setErrors(Object.fromEntries(err.details.map((d) => [d.field, d.message])));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="eventType" label="Event type" error={errors.eventType}>
          <input id="eventType" className="input input-bordered w-full" value={form.eventType} onChange={set("eventType")} placeholder="Wedding, Birthday…" />
        </Field>
        <Field id="eventDate" label="Event date" error={errors.eventDate}>
          <input id="eventDate" type="date" min={tomorrowISO()} className="input input-bordered w-full" value={form.eventDate} onChange={set("eventDate")} />
        </Field>
        <Field id="guestCount" label={`Number of guests (min ${pkg.minGuests})`} error={errors.guestCount}>
          <input id="guestCount" type="number" min={pkg.minGuests} className="input input-bordered w-full" value={form.guestCount} onChange={set("guestCount")} />
        </Field>
        <Field id="contactPhone" label="Contact number" error={errors.contactPhone}>
          <input id="contactPhone" type="tel" className="input input-bordered w-full" value={form.contactPhone} onChange={set("contactPhone")} placeholder="01XXXXXXXXX" />
        </Field>
      </div>
      <Field id="location" label="Event location" error={errors.location}>
        <input id="location" className="input input-bordered w-full" value={form.location} onChange={set("location")} placeholder="Venue name and full address" />
      </Field>
      <Field id="specialInstructions" label="Special requirements (optional)" error={errors.specialInstructions}>
        <textarea id="specialInstructions" rows={3} maxLength={1000} className="textarea textarea-bordered w-full" value={form.specialInstructions} onChange={set("specialInstructions")} placeholder="Allergies, serving time, setup needs…" />
      </Field>

      <div className="flex items-center justify-between rounded-xl bg-base-200 p-4">
        <div className="flex items-center gap-2 text-sm text-base-content/70">
          <Calculator size={18} className="text-primary" />
          <span>{currency(pkg.pricePerPerson)} × {Number(form.guestCount) || 0} guests</span>
        </div>
        <p className="font-display text-2xl font-semibold text-primary">{currency(estimate)}</p>
      </div>
      <p className="text-xs text-base-content/60">
        No payment now. The final total is confirmed by our server using the package price, and you pay only after your event is completed.
      </p>

      <div className="flex justify-end gap-2">
        <button type="button" className="btn btn-ghost" onClick={onDone}>Cancel</button>
        <button className="btn btn-primary min-w-40" disabled={busy}>
          {busy && <span className="loading loading-spinner loading-sm" />} Submit Request
        </button>
      </div>
    </form>
  );
}

export default function PackageDetails({ id }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const { data: pkg, loading, error, reload } = useApi(`/packages/${id}`, undefined, { auth: false });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  if (loading) return <Spinner label="Loading package…" className="min-h-[50vh]" />;
  if (error) return <div className="container-x py-16"><ErrorState message={error} onRetry={reload} /></div>;

  const images = [pkg.image, ...(pkg.gallery || [])].filter(Boolean);
  const role = session?.user?.role;

  const onBook = () => {
    if (!session?.user) {
      toast.info("Please log in to book this package");
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    if (role !== "customer") {
      toast.error("Only customer accounts can book packages");
      return;
    }
    setOpen(true);
  };

  const grouped = FOOD_CATEGORIES.map((c) => [c, pkg.menuItems.filter((m) => m.category === c)]).filter(([, items]) => items.length);

  return (
    <div className="container-x py-10">
      <nav className="mb-6 text-sm text-base-content/60" aria-label="Breadcrumb">
        <Link href="/packages" className="hover:text-primary">Catering Services</Link> <span aria-hidden>/</span> <span className="font-medium text-secondary">{pkg.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr]">
        <div>
         {/* Package Main Image */}
<div className="group relative aspect-[16/10] overflow-hidden rounded-2xl bg-base-300">
  {/* eslint-disable-next-line @next/next/no-img-element */}
  <img
    src={images[active] || fallbackImage}
    alt={pkg.name}
    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
  />

  {/* Wishlist Heart Button */}
  <div className="absolute right-4 top-4 z-20">
    <SavePackage pkg={pkg} />
  </div>
</div>
          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-3">
              {images.map((src, i) => (
                <button key={src + i} onClick={() => setActive(i)} className={`aspect-[4/3] overflow-hidden rounded-lg border-2 ${i === active ? "border-primary" : "border-transparent"}`} aria-label={`Show image ${i + 1}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <span className="badge badge-accent mb-3 border-0 font-semibold">{pkg.category}</span>
          <h1 className="font-display text-3xl font-semibold text-secondary sm:text-4xl">{pkg.name}</h1>
          <p className="mt-3 leading-relaxed text-base-content/75">{pkg.description}</p>

          <div className="card-surface mt-6 p-5">
            <p className="font-display text-4xl font-semibold text-primary">
              {currency(pkg.pricePerPerson)}
              <span className="ml-1.5 font-sans text-sm font-medium text-base-content/60">per person</span>
            </p>
            <p className="mt-2 flex items-center gap-2 text-sm text-base-content/75"><Users size={16} /> Minimum {pkg.minGuests} guests</p>
            <p className="mt-1 text-sm text-base-content/75">Example: {pkg.minGuests} guests = <strong>{currency(pkg.minGuests * pkg.pricePerPerson)}</strong></p>
            
            

            <button onClick={onBook} disabled={isPending} className="btn btn-primary btn-lg mt-5 w-full">Book This Package</button>
            <p className="mt-3 text-center text-xs text-base-content/60">No advance payment · Pay after your event is served</p>
          </div>
        </aside>
      </div>

      <section className="mt-14">
        <h2 className="section-title mb-6">What&apos;s included in the menu</h2>
        <div className="space-y-9">
          {grouped.map(([cat, items]) => (
            <div key={cat}>
              <h3 className="mb-4 border-b border-base-300 pb-2 text-lg font-semibold text-primary">{cat}</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((m) => (
                  <div key={m.id} className="card-surface flex h-full gap-4 p-4">
                    {m.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.image} alt={m.name} className="h-20 w-20 shrink-0 rounded-lg object-cover" />
                    ) : (
                      <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-base-200 font-display text-2xl text-primary">{m.name[0]}</span>
                    )}
                    <div className="min-w-0">
                      <h4 className="font-semibold text-secondary">{m.name}</h4>
                      <p className="mt-0.5 line-clamp-3 text-sm text-base-content/70">{m.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-14 grid gap-6 lg:grid-cols-2">
        {pkg.additionalInfo && (
          <section className="card-surface p-6">
            <h2 className="mb-2 text-xl font-semibold text-secondary">Additional information</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-base-content/75">{pkg.additionalInfo}</p>
          </section>
        )}
        <section className="card-surface p-6">
          <h2 className="mb-3 flex items-center gap-2 text-xl font-semibold text-secondary"><Building2 size={20} className="text-primary" /> Catering partner</h2>
          <p className="font-semibold">{pkg.manager.businessName}</p>
          {pkg.manager.description && <p className="mt-1 text-sm text-base-content/70">{pkg.manager.description}</p>}
          <ul className="mt-3 space-y-1.5 text-sm text-base-content/75">
            {pkg.manager.address && <li className="flex items-center gap-2"><MapPin size={15} /> {pkg.manager.address}</li>}
            {pkg.manager.phone && <li className="flex items-center gap-2"><Phone size={15} /> {pkg.manager.phone}</li>}
          </ul>
        </section>
      </div>

      {pkg.reviews?.length > 0 && (
        <section className="mt-14">
          <h2 className="section-title mb-6">Customer reviews</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {pkg.reviews.map((r) => (
              <div key={r._id} className="card-surface p-5">
                <div className="mb-2 flex items-center justify-between">
                  <p className="font-semibold text-secondary">{r.customerName}</p>
                  <div className="flex text-accent">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={14} fill="currentColor" />)}</div>
                </div>
                <p className="text-sm text-base-content/75">{r.comment}</p>
                <p className="mt-2 text-xs text-base-content/50">{formatDate(r.createdAt)}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={`Book “${pkg.name}”`} wide>
        {open && <BookingForm pkg={pkg} onDone={() => setOpen(false)} />}
      </Modal>
    </div>
  );
}
