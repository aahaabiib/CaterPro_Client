"use client";

import Link from "next/link";
import { ArrowRight, UtensilsCrossed } from "lucide-react";
import PackageCard from "@/components/PackageCard";
import { CardSkeletonGrid, EmptyState, ErrorState } from "@/components/ui";
import { useApi } from "@/lib/useApi";

export default function FeaturedPackages() {
  // featured first; if admin has not flagged any, fall back to the newest packages
  const featured = useApi("/packages", { featured: "true", limit: 6 }, { auth: false });
  const latest = useApi("/packages", { limit: 6 }, { auth: false, enabled: !featured.loading && !featured.error && !featured.data?.items?.length });

  const loading = featured.loading || (latest.loading && !featured.data?.items?.length);
  const items = featured.data?.items?.length ? featured.data.items : latest.data?.items || [];
  const error = featured.error || latest.error;

  return (
    <section className="container-x py-20">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Handpicked for you</p>
          <h2 className="section-title">Featured Catering Packages</h2>
        </div>
        <Link href="/packages" className="btn btn-outline btn-secondary">
          View All Packages <ArrowRight size={16} />
        </Link>
      </div>

      {loading ? (
        <CardSkeletonGrid count={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={featured.reload} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No packages published yet"
          message="Our catering partners are preparing their menus. Please check back soon."
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.slice(0, 6).map((p) => (
            <PackageCard key={p._id} pkg={p} />
          ))}
        </div>
      )}
    </section>
  );
}
