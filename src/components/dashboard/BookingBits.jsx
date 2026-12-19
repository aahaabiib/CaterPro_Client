"use client";

import { Check } from "lucide-react";
import { BOOKING_STEPS, paymentLabel, statusBadge } from "@/lib/utils";

export const StatusBadge = ({ status }) => <span className={`badge badge-sm whitespace-nowrap font-semibold ${statusBadge(status)}`}>{status}</span>;

export const PaymentBadge = ({ booking }) => {
  const label = paymentLabel(booking);
  return <span className={`badge badge-sm whitespace-nowrap font-semibold ${statusBadge(label)}`}>{label}</span>;
};

/** Horizontal tracker for Pending -> Confirmed -> Preparation -> In Progress -> Completed */
export function ProgressTracker({ status }) {
  if (status === "Rejected" || status === "Cancelled") {
    return <div className={`alert ${status === "Rejected" ? "alert-error" : ""} text-sm`}>This booking was {status.toLowerCase()}.</div>;
  }
  const current = BOOKING_STEPS.indexOf(status);
  return (
    <ol className="flex w-full items-start" aria-label="Booking progress">
      {BOOKING_STEPS.map((s, i) => {
        const done = i < current || status === "Completed";
        const active = i === current && status !== "Completed";
        return (
          <li key={s} className="flex flex-1 flex-col items-center text-center">
            <div className="flex w-full items-center">
              <span className={`h-0.5 flex-1 ${i === 0 ? "opacity-0" : done || active ? "bg-primary" : "bg-base-300"}`} />
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold ${
                  done ? "border-primary bg-primary text-primary-content" : active ? "border-primary bg-base-100 text-primary ring-4 ring-primary/15" : "border-base-300 bg-base-100 text-base-content/40"
                }`}
              >
                {done ? <Check size={15} /> : i + 1}
              </span>
              <span className={`h-0.5 flex-1 ${i === BOOKING_STEPS.length - 1 ? "opacity-0" : done ? "bg-primary" : "bg-base-300"}`} />
            </div>
            <span className={`mt-2 text-[11px] font-semibold leading-tight sm:text-xs ${done || active ? "text-secondary" : "text-base-content/40"}`}>{s}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function InfoRow({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-base-300/70 py-3 last:border-0 sm:flex-row sm:justify-between sm:gap-6">
      <dt className="text-sm text-base-content/60">{label}</dt>
      <dd className="text-sm font-semibold text-secondary sm:text-right">{children}</dd>
    </div>
  );
}
