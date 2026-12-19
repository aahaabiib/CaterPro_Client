"use client";

import { useState } from "react";
import { Eye } from "lucide-react";
import { Modal } from "@/components/ui";
import { InfoRow } from "./BookingBits";
import { currency, formatDateTime } from "@/lib/utils";

const tone = (s) => (s === "Paid" ? "badge-success" : s === "Failed" ? "badge-error" : s === "Refunded" ? "badge-neutral" : "badge-warning");

export default function TransactionTable({ items, showManager = false }) {
  const [view, setView] = useState(null);
  return (
    <>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>Transaction ID</th><th>Customer</th>{showManager && <th>Manager</th>}<th>Amount</th><th>Method</th><th>Status</th><th>Date</th><th /></tr>
          </thead>
          <tbody>
            {items.map((t) => (
              <tr key={t._id} className="hover">
                <td className="whitespace-nowrap font-mono text-xs">{t.transactionId}</td>
                <td className="whitespace-nowrap font-semibold text-secondary">{t.customerName}</td>
                {showManager && <td className="whitespace-nowrap">{t.managerName}</td>}
                <td className="whitespace-nowrap font-semibold">{currency(t.amount)}</td>
                <td className="whitespace-nowrap">{t.paymentMethod}</td>
                <td><span className={`badge badge-sm font-semibold ${tone(t.status)}`}>{t.status}</span></td>
                <td className="whitespace-nowrap">{formatDateTime(t.paidAt || t.createdAt)}</td>
                <td><button className="btn btn-ghost btn-xs h-8" onClick={() => setView(t)} aria-label="View transaction"><Eye size={15} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={!!view} onClose={() => setView(null)} title="Transaction details">
        {view && (
          <dl>
            <InfoRow label="Transaction ID"><span className="font-mono text-xs">{view.transactionId}</span></InfoRow>
            <InfoRow label="Package">{view.packageName}</InfoRow>
            <InfoRow label="Customer">{view.customerName} ({view.customerEmail})</InfoRow>
            <InfoRow label="Catering manager">{view.managerName}</InfoRow>
            <InfoRow label="Amount">{currency(view.amount)} {view.currency}</InfoRow>
            <InfoRow label="Method">{view.paymentMethod}</InfoRow>
            <InfoRow label="Status"><span className={`badge badge-sm font-semibold ${tone(view.status)}`}>{view.status}</span></InfoRow>
            <InfoRow label="Created">{formatDateTime(view.createdAt)}</InfoRow>
            {view.paidAt && <InfoRow label="Paid at">{formatDateTime(view.paidAt)}</InfoRow>}
            {view.failureReason && <InfoRow label="Failure reason">{view.failureReason}</InfoRow>}
          </dl>
        )}
      </Modal>
    </>
  );
}
