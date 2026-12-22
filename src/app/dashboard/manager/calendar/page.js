"use client";
import { useState } from "react";
import { useApi } from "@/lib/useApi";
import { PageHeader, ErrorState, Spinner } from "@/components/ui";
import BookingDetailModal from "@/components/dashboard/BookingDetailModal";
import { StatusBadge } from "@/components/dashboard/BookingBits";
import { currency } from "@/lib/utils";

const dayKey = (d) =>
  new Date(d).toLocaleDateString("sv-SE", { timeZone: "Asia/Dhaka" });
const tones = {
  Confirmed: "bg-blue-600",
  Preparation: "bg-purple-600",
  "In Progress": "bg-amber-600",
  Completed: "bg-emerald-700",
};
export default function Calendar() {
  const [today] = useState(() => dayKey(Date.now()));
  const [month, setMonth] = useState(today.slice(0, 7));
  const [day, setDay] = useState("");
  const [view, setView] = useState(null);
  const { data, loading, error, reload } = useApi("/bookings/manager/events");
  const [y, m] = month.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  function move(delta) {
    setMonth(new Date(Date.UTC(y, m - 1 + delta, 1)).toISOString().slice(0, 7));
    setDay("");
  }
  if (loading) return <Spinner label="Loading events…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const events = data.items.filter((b) =>
    dayKey(b.eventDate).startsWith(month),
  );
  const list = events.filter((b) => !day || dayKey(b.eventDate) === day);
  return (
    <>
      <PageHeader
        title="Event calendar"
        subtitle="Your confirmed, ongoing and completed events · Bangladesh time"
      />
      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <section className="card-surface min-w-0 p-3 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-secondary">
              {first.toLocaleDateString("en-GB", {
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              })}
            </h2>
            <div className="join">
              <button
                className="btn join-item"
                aria-label="Previous month"
                onClick={() => move(-1)}
              >
                ‹
              </button>
              <button
                className="btn join-item"
                onClick={() => {
                  setMonth(today.slice(0, 7));
                  setDay(today);
                }}
              >
                Today
              </button>
              <button
                className="btn join-item"
                aria-label="Next month"
                onClick={() => move(1)}
              >
                ›
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
              <span key={d} className="py-2 text-center text-xs font-bold">
                {d}
              </span>
            ))}
            {Array.from({ length: first.getUTCDay() }, (_, i) => (
              <span key={"blank" + i} />
            ))}
            {Array.from({ length: count }, (_, i) => {
              const key = month + "-" + String(i + 1).padStart(2, "0");
              const rows = events.filter((b) => dayKey(b.eventDate) === key);
              return (
                <button
                  key={key}
                  aria-label={key + ", " + rows.length + " events"}
                  aria-pressed={day === key}
                  onClick={() => setDay(day === key ? "" : key)}
                  className={
                    "flex min-h-14 flex-col items-center gap-1 rounded-lg py-2 text-sm sm:min-h-20 " +
                    (day === key
                      ? "bg-secondary text-white"
                      : key === today
                        ? "bg-accent text-black"
                        : "bg-base-200 hover:bg-accent/20")
                  }
                >
                  {i + 1}
                  <span className="flex flex-wrap justify-center gap-1">
                    {rows.slice(0, 3).map((b) => (
                      <span
                        key={b._id}
                        className={
                          "size-2 rounded-full ring-1 ring-white " +
                          tones[b.status]
                        }
                      />
                    ))}
                    {rows.length > 3 && <small>+{rows.length - 3}</small>}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-5 flex flex-wrap gap-3 text-xs">
            {Object.entries(tones).map(([s, t]) => (
              <span key={s}>
                <span
                  className={"mr-1 inline-block size-2 rounded-full " + t}
                />
                {s}
              </span>
            ))}
          </div>
        </section>
        <section className="card-surface min-w-0 p-4">
          <h2 className="text-xl font-bold">
            {day || "This month"} · {list.length}
          </h2>
          {day && (
            <button className="btn btn-link" onClick={() => setDay("")}>
              Show entire month
            </button>
          )}
          {!list.length && <p className="py-8">No events scheduled.</p>}
          {list.map((b) => (
            <button
              key={b._id}
              onClick={() => setView(b)}
              className="mt-3 block w-full rounded-xl bg-base-200 p-4 text-left hover:ring-1"
            >
              <span className="flex flex-wrap justify-between gap-1 text-sm">
                {dayKey(b.eventDate)} <StatusBadge status={b.status} />
              </span>
              <strong className="my-2 block">{b.packageSnapshot.name}</strong>
              {b.customerName} · {b.guestCount} guests ·{" "}
              {currency(b.totalAmount)}
              <span className="block break-words text-sm">{b.location}</span>
            </button>
          ))}
        </section>
      </div>
      <BookingDetailModal booking={view} onClose={() => setView(null)} />
    </>
  );
}
