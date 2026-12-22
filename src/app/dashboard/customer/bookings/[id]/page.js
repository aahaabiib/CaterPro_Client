"use client";
import BookingPDF from "@/components/BookingPDF";

import { use, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Star } from "lucide-react";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { ConfirmDialog, ErrorState, Spinner } from "@/components/ui";
import { InfoRow, PaymentBadge, ProgressTracker, StatusBadge } from "@/components/dashboard/BookingBits";
import PayButton from "@/components/dashboard/PayButton";
import { Card } from "@/components/dashboard/Charts";
import { currency, formatDate, formatDateTime } from "@/lib/utils";

function ReviewForm({ bookingId, onDone }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (comment.trim().length < 10) return toast.error("Please write at least 10 characters");
    setBusy(true);
    try {
      const r = await api.post("/reviews", { bookingId, rating, comment });
      toast.success(r.message);
      onDone();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} star${n > 1 ? "s" : ""}`} className={n <= rating ? "text-accent" : "text-base-300"}>
            <Star size={26} fill="currentColor" />
          </button>
        ))}
      </div>
      <textarea className="textarea textarea-bordered w-full" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="How was the food and service?" maxLength={600} />
      <button className="btn btn-primary btn-sm h-10" disabled={busy}>{busy && <span className="loading loading-spinner loading-xs" />} Submit review</button>
    </form>
  );
}

export default function BookingDetails({ params }) {
  const { id } = use(params);
  const sp = useSearchParams();
  const { data: b, loading, error, reload } = useApi(`/bookings/${id}`);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  if (loading) return <Spinner label="Loading booking…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const cancel = async () => {
    setBusy(true);
    try {
      await api.patch(`/bookings/${id}/cancel`);
      toast.success("Booking cancelled");
      setConfirm(false);
      reload();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const canPay = b.status === "Completed" && b.paymentStatus !== "Paid";
  const groups = Object.entries(
    (b.packageSnapshot.menuItems || []).reduce((acc, m) => ((acc[m.category] ||= []).push(m), acc), {})
  );

  return (
    <>
      <Link href="/dashboard/customer/bookings" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"><ArrowLeft size={15} /> Back to bookings</Link>

      {sp.get("payment") === "cancelled" && <div className="alert alert-warning mb-4 text-sm">Payment was cancelled. You can try again whenever you are ready.</div>}

      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-secondary sm:text-3xl">{b.packageSnapshot.name}</h1>
          <p className="mt-1 text-sm text-base-content/60">Booking #{String(b._id).slice(-8).toUpperCase()} · requested {formatDate(b.createdAt)}</p>
        </div>
        <div className="flex gap-2"><StatusBadge status={b.status} /><PaymentBadge booking={b} /></div>
      </div>

      {["Confirmed","Preparation","In Progress","Completed"].includes(b.status)&&<BookingPDF booking={b}/>}
      <Card title="Event progress" className="mb-6"><ProgressTracker status={b.status} /></Card>

      {canPay && (
        <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-primary/30 bg-primary/5 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold text-secondary">Your event is complete — payment is open</p>
            <p className="text-sm text-base-content/70">Pay the full amount of <strong>{currency(b.totalAmount)}</strong> securely by card.</p>
          </div>
          <PayButton bookingId={b._id} label={`Pay ${currency(b.totalAmount)}`} />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Event details">
          <dl>
            <InfoRow label="Event type">{b.eventType}</InfoRow>
            <InfoRow label="Event date">{formatDate(b.eventDate)}</InfoRow>
            <InfoRow label="Location">{b.location}</InfoRow>
            <InfoRow label="Guests">{b.guestCount}</InfoRow>
            <InfoRow label="Contact">{b.contactPhone}</InfoRow>
            <InfoRow label="Special instructions">{b.specialInstructions || "—"}</InfoRow>
            <InfoRow label="Catering partner">{b.managerName}</InfoRow>
          </dl>
        </Card>

        <Card title="Price & payment">
          <dl>
            <InfoRow label="Price per person">{currency(b.pricePerPerson)}</InfoRow>
            <InfoRow label="Guests">× {b.guestCount}</InfoRow>
            <InfoRow label="Total amount"><span className="text-lg text-primary">{currency(b.totalAmount)}</span></InfoRow>
            <InfoRow label="Payment status"><PaymentBadge booking={b} /></InfoRow>
            {b.transaction && <InfoRow label="Transaction ID"><span className="font-mono text-xs">{b.transaction.transactionId}</span></InfoRow>}
            {b.paidAt && <InfoRow label="Paid on">{formatDateTime(b.paidAt)}</InfoRow>}
          </dl>
          {b.status === "Pending" && <button onClick={() => setConfirm(true)} className="btn btn-outline btn-error btn-sm mt-4 h-10">Cancel booking request</button>}
        </Card>
      </div>

      <Card title="Included menu items" className="mt-6">
        <div className="space-y-5">
          {groups.map(([cat, items]) => (
            <div key={cat}>
              <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-primary">{cat}</h3>
              <ul className="grid gap-2 sm:grid-cols-2">
                {items.map((m) => (
                  <li key={m.id} className="rounded-lg bg-base-200 px-3.5 py-2.5 text-sm">
                    <span className="font-semibold text-secondary">{m.name}</span>
                    <span className="block text-xs text-base-content/65">{m.description}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Card>

      {b.status === "Completed" && (
        <Card title="Your review" className="mt-6">
          {b.review ? (
            <div>
              <div className="flex text-accent">{Array.from({ length: b.review.rating }).map((_, i) => <Star key={i} size={18} fill="currentColor" />)}</div>
              <p className="mt-2 text-sm text-base-content/80">{b.review.comment}</p>
            </div>
          ) : (
            <ReviewForm bookingId={b._id} onDone={reload} />
          )}
        </Card>
      )}

      <ConfirmDialog open={confirm} title="Cancel this booking request?" message="This cannot be undone. You can always submit a new request later." confirmLabel="Yes, cancel" busy={busy} onConfirm={cancel} onCancel={() => setConfirm(false)} />
    </>
  );
}
