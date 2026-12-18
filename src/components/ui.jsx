"use client";

import { useEffect, useRef } from "react";
import { AlertTriangle, Inbox, Loader2 } from "lucide-react";

export function Spinner({ label = "Loading…", className = "" }) {
  return (
    <div className={`flex items-center justify-center gap-3 py-16 text-base-content/70 ${className}`} role="status">
      <Loader2 className="h-5 w-5 animate-spin text-primary" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

export function FullPageLoader({ label = "Loading CaterPro…" }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3" role="status">
      <span className="loading loading-ring loading-lg text-primary" />
      <p className="text-sm font-medium text-base-content/70">{label}</p>
    </div>
  );
}

export function EmptyState({ title = "Nothing here yet", message, action, icon: Icon = Inbox }) {
  return (
    <div className="card-surface flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-base-200 text-primary">
        <Icon size={26} />
      </span>
      <h3 className="text-xl font-semibold text-secondary">{title}</h3>
      {message && <p className="max-w-md text-sm text-base-content/70">{message}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message = "Something went wrong.", onRetry }) {
  return (
    <div className="card-surface flex flex-col items-center gap-3 border-error/30 px-6 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-error/10 text-error">
        <AlertTriangle size={26} />
      </span>
      <p className="max-w-md text-sm text-base-content/80">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn btn-outline btn-sm">
          Try again
        </button>
      )}
    </div>
  );
}

export function CardSkeletonGrid({ count = 6 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card-surface overflow-hidden">
          <div className="skeleton h-48 w-full rounded-none" />
          <div className="space-y-3 p-5">
            <div className="skeleton h-4 w-24" />
            <div className="skeleton h-6 w-3/4" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-2/3" />
            <div className="skeleton mt-4 h-10 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <tbody>
          {Array.from({ length: rows }).map((_, r) => (
            <tr key={r}>
              {Array.from({ length: cols }).map((__, c) => (
                <td key={c}><div className="skeleton h-5 w-full min-w-16" /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Confirmation dialog for destructive / important actions */
export function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", danger = true, busy, onConfirm, onCancel }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog ref={ref} className="modal" onClose={onCancel}>
      <div className="modal-box">
        <h3 className="text-xl font-semibold text-secondary">{title}</h3>
        <p className="py-4 text-sm text-base-content/80">{message}</p>
        <div className="modal-action">
          <button className="btn btn-ghost" onClick={onCancel} disabled={busy}>Keep it</button>
          <button className={`btn ${danger ? "btn-error" : "btn-primary"}`} onClick={onConfirm} disabled={busy}>
            {busy && <span className="loading loading-spinner loading-xs" />}
            {confirmLabel}
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop"><button aria-label="Close">close</button></form>
    </dialog>
  );
}

export function Modal({ open, onClose, title, children, wide = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="modal" onClose={onClose}>
      <div className={`modal-box ${wide ? "max-w-3xl" : ""}`}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h3 className="text-xl font-semibold text-secondary">{title}</h3>
          <button className="btn btn-ghost btn-sm btn-circle" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {children}
      </div>
      <form method="dialog" className="modal-backdrop"><button aria-label="Close">close</button></form>
    </dialog>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold text-secondary sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-base-content/70">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, tone = "primary", hint }) {
  const tones = {
    primary: "bg-primary/10 text-primary",
    secondary: "bg-secondary/10 text-secondary",
    accent: "bg-accent/25 text-accent-content",
    success: "bg-success/10 text-success",
    warning: "bg-warning/15 text-warning",
  };
  return (
    <div className="card-surface flex items-center gap-4 p-5">
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
        {Icon && <Icon size={22} />}
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold uppercase tracking-wide text-base-content/60">{label}</p>
        <p className="truncate font-display text-2xl font-semibold text-secondary">{value}</p>
        {hint && <p className="truncate text-xs text-base-content/60">{hint}</p>}
      </div>
    </div>
  );
}

export function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const pages = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) pages.push(p);
    else if (pages[pages.length - 1] !== "…") pages.push("…");
  }
  return (
    <nav className="join mt-10 flex justify-center" aria-label="Pagination">
      <button className="btn join-item btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>«</button>
      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`e${i}`} className="btn join-item btn-sm btn-disabled">…</span>
        ) : (
          <button key={p} className={`btn join-item btn-sm ${p === page ? "btn-secondary" : ""}`} onClick={() => onChange(p)} aria-current={p === page ? "page" : undefined}>
            {p}
          </button>
        )
      )}
      <button className="btn join-item btn-sm" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>»</button>
    </nav>
  );
}
