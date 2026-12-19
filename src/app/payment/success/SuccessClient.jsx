"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import Logo from "@/components/Logo";
import RoleGuard from "@/components/RoleGuard";
import { api } from "@/lib/api";
import { currency } from "@/lib/utils";

function Verifier() {
  const sessionId = useSearchParams().get("session_id");
  const [state, setState] = useState(sessionId ? { phase: "checking" } : { phase: "error", message: "Missing payment session." });
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    if (!sessionId) return;
    // the server asks Stripe directly; the browser result is never trusted
    api.post("/payments/verify", { sessionId })
      .then((r) => setState({ phase: r.status === "Paid" ? "paid" : "pending", ...r }))
      .catch((e) => setState({ phase: "error", message: e.message }));
  }, [sessionId]);

  const { phase } = state;
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-base-200 px-6 text-center">
      <Logo />
      {phase === "checking" && (
        <>
          <span className="loading loading-ring loading-lg text-primary" />
          <h1 className="font-display text-3xl font-semibold text-secondary">Verifying your payment…</h1>
          <p className="text-base-content/70">Please don&apos;t close this page.</p>
        </>
      )}
      {phase === "paid" && (
        <>
          <CheckCircle2 size={64} className="text-success" />
          <h1 className="font-display text-3xl font-semibold text-secondary">Payment successful</h1>
          <p className="text-base-content/70">We received {currency(state.amount)}. Transaction <span className="font-mono text-sm">{state.transactionId}</span></p>
          <div className="flex gap-3">
            <Link href={`/dashboard/customer/bookings/${state.bookingId}`} className="btn btn-primary">View booking</Link>
            <Link href="/dashboard/customer/bookings" className="btn btn-outline">All bookings</Link>
          </div>
        </>
      )}
      {phase === "pending" && (
        <>
          <Clock size={64} className="text-warning" />
          <h1 className="font-display text-3xl font-semibold text-secondary">Payment not confirmed yet</h1>
          <p className="max-w-md text-base-content/70">Stripe hasn&apos;t confirmed the payment. If you were charged, it will update automatically within a few minutes.</p>
          <Link href="/dashboard/customer/bookings" className="btn btn-primary">Back to bookings</Link>
        </>
      )}
      {phase === "error" && (
        <>
          <XCircle size={64} className="text-error" />
          <h1 className="font-display text-3xl font-semibold text-secondary">We couldn&apos;t verify this payment</h1>
          <p className="max-w-md text-base-content/70">{state.message}</p>
          <Link href="/dashboard/customer/bookings" className="btn btn-primary">Back to bookings</Link>
        </>
      )}
    </div>
  );
}

export default function SuccessClient() {
  return (
    <RoleGuard roles={["customer"]}>
      <Verifier />
    </RoleGuard>
  );
}
