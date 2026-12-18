"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";

export default function GlobalError({ reset }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-base-200 px-6 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-warning/15 text-warning"><TriangleAlert size={38} /></span>
      <h1 className="font-display text-4xl font-semibold text-secondary">Something went wrong</h1>
      <p className="max-w-md text-base-content/70">An unexpected error occurred. Please try again — if it keeps happening, come back in a few minutes.</p>
      <div className="flex gap-3">
        <button onClick={reset} className="btn btn-primary">Try again</button>
        <Link href="/" className="btn btn-outline">Back to Home</Link>
      </div>
    </div>
  );
}
