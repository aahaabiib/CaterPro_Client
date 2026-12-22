"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Download } from "lucide-react";
import { api } from "@/lib/api";
import { makeDocument } from "@/lib/bookingPDF";

export default function BookingPDF({ booking }) {
  const [busy, setBusy] = useState(false);
  const label =
    booking.paymentStatus === "Paid"
      ? "Invoice"
      : booking.paymentStatus === "Refunded"
        ? "Refund summary"
        : "Booking summary";
  async function download() {
    setBusy(true);
    try {
      const fresh = await api.get("/bookings/" + booking._id);
      if (
        !["Confirmed", "Preparation", "In Progress", "Completed"].includes(
          fresh.status,
        )
      )
        throw new Error("Refresh your booking first.");
      const { doc, filename } = await makeDocument(fresh);
      doc.save(filename);
    } catch (err) {
      toast.error(err.message || "Unable to download PDF");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mb-5 flex flex-wrap items-center gap-3">
      <button
        disabled={busy}
        onClick={download}
        className="btn btn-outline btn-secondary"
      >
        {busy ? (
          <span className="loading loading-spinner" />
        ) : (
          <Download size={17} />
        )}{" "}
        {label} · PDF
      </button>
      {booking.refundedAmount > 0 && (
        <span>Refunded ৳{booking.refundedAmount.toLocaleString("en-BD")}</span>
      )}
    </div>
  );
}
