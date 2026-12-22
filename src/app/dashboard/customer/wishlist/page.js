"use client";
import Link from "next/link";
import { useWishlist, SavePackage } from "@/components/Wishlist";
import PackageCard from "@/components/PackageCard";
import { Spinner, ErrorState, PageHeader } from "@/components/ui";
export default function Wishlist() {
  const saved = useWishlist();
  if (!saved || saved.loading) return <Spinner label="Loading wishlist…" />;
  if (saved.error)
    return <ErrorState message={saved.error} onRetry={saved.reload} />;
  const { items } = saved.data;
  return (
    <>
      <PageHeader
        title={"Wishlist (" + items.length + ")"}
        subtitle="Saved packages for your next event."
        action={
          <Link className="btn btn-primary" href="/packages">
            Explore packages
          </Link>
        }
      />
      {!items.length ? (
        <div className="card-surface p-10 text-center">
          Use the heart on a package to save it here.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((p) =>
            p.unavailable ? (
              <div
                key={p._id}
                className="card-surface flex items-center justify-between p-5"
              >
                Package unavailable <SavePackage pkg={p} />
              </div>
            ) : (
              <PackageCard key={p._id} pkg={p} />
            ),
          )}
        </div>
      )}
    </>
  );
}
