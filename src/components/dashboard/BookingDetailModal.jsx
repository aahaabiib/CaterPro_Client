"use client";

import { Modal } from "@/components/ui";
import { InfoRow, PaymentBadge, StatusBadge } from "./BookingBits";
import { currency, formatDate } from "@/lib/utils";

export default function BookingDetailModal({ booking: b, onClose }) {
  return (
    <Modal open={!!b} onClose={onClose} title="Booking details" wide>
      {b && (
        <div className="grid gap-6 md:grid-cols-2">
          <dl>
            <InfoRow label="Customer">{b.customerName}</InfoRow>
            <InfoRow label="Email">{b.customerEmail}</InfoRow>
            <InfoRow label="Phone">{b.contactPhone}</InfoRow>
            <InfoRow label="Event type">{b.eventType}</InfoRow>
            <InfoRow label="Event date">{formatDate(b.eventDate)}</InfoRow>
            <InfoRow label="Location">{b.location}</InfoRow>
            <InfoRow label="Special instructions">{b.specialInstructions || "—"}</InfoRow>
          </dl>
          <div>
            <dl>
              <InfoRow label="Package">{b.packageSnapshot.name}</InfoRow>
              <InfoRow label="Price per person (fixed)">{currency(b.pricePerPerson)}</InfoRow>
              <InfoRow label="Guests">{b.guestCount}</InfoRow>
              <InfoRow label="Total amount"><span className="text-primary">{currency(b.totalAmount)}</span></InfoRow>
              <InfoRow label="Booking status"><StatusBadge status={b.status} /></InfoRow>
              <InfoRow label="Payment"><PaymentBadge booking={b} /></InfoRow>
            </dl>
            <h4 className="mb-2 mt-4 text-sm font-bold text-secondary">Included menu</h4>
            <ul className="max-h-44 space-y-1 overflow-y-auto text-sm">
              {b.packageSnapshot.menuItems.map((m) => (
                <li key={m.id} className="flex justify-between gap-2 rounded bg-base-200 px-3 py-1.5"><span>{m.name}</span><span className="text-xs text-base-content/60">{m.category}</span></li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Modal>
  );
}
