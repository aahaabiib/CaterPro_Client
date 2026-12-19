"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

/** Starts Stripe Checkout. The server decides the amount — only the booking id is sent. */
export default function PayButton({ bookingId, size = "md", label = "Pay now" }) {
  const [busy, setBusy] = useState(false);

  const pay = async () => {
    setBusy(true);
    try {
      const { url } = await api.post("/payments/checkout", { bookingId });
      window.location.href = url;
    } catch (e) {
      toast.error(e.message);
      setBusy(false);
    }
  };

  const cls = size === "xs" ? "btn-xs h-8" : size === "lg" ? "btn-lg w-full" : "";
  return (
    <button onClick={pay} disabled={busy} className={`btn btn-primary ${cls}`}>
      {busy ? <span className="loading loading-spinner loading-xs" /> : <CreditCard size={size === "xs" ? 14 : 18} />}
      {busy ? "Redirecting…" : label}
    </button>
  );
}
