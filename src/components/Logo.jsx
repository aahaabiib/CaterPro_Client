import Link from "next/link";

export function LogoMark({ className = "h-9 w-9" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#1f3d2f" />
      {/* cloche */}
      <path d="M9 31a15 15 0 0 1 30 0z" fill="#e3a72f" />
      <rect x="7" y="31" width="34" height="3.5" rx="1.75" fill="#faf5ec" />
      <circle cx="24" cy="14.5" r="2.4" fill="#faf5ec" />
      <path d="M15 27a9.5 9.5 0 0 1 6-7" stroke="#fff8f0" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity=".7" />
    </svg>
  );
}

export default function Logo({ light = false }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="CaterPro home">
      <LogoMark />
      <span
        className={`font-display text-2xl font-semibold tracking-tight ${
          light ? "text-base-200" : "text-secondary"
        }`}
      >
        Cater<span className={light ? "text-accent" : "text-primary"}>Pro</span>
      </span>
    </Link>
  );
}
