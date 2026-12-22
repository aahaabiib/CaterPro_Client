"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Search, SearchX, X } from "lucide-react";
import PackageCard from "./PackageCard";
import { CardSkeletonGrid, EmptyState, ErrorState, Pagination } from "./ui";
import { useApi } from "@/lib/useApi";

/** Shared by /packages and /dashboard/customer/packages. All filtering happens in the backend query. */
export default function PackageBrowser({ detailBase = "/packages" }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const q = sp.get("search") || "";
  const category = sp.get("category") || "";
  const minPrice = sp.get("minPrice") || "";
  const maxPrice = sp.get("maxPrice") || "";
  const sort = sp.get("sort") || "";
  const page = Number(sp.get("page") || 1);

  const [searchText, setSearchText] = useState(q);
  const [min, setMin] = useState(minPrice);
  const [max, setMax] = useState(maxPrice);

  const setParams = (patch) => {
    const next = new URLSearchParams(sp.toString());
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!("page" in patch)) next.delete("page");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  // debounce the search box
  useEffect(() => {
    if (searchText === q) return;
    const t = setTimeout(() => setParams({ search: searchText.trim() }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  const cats = useApi("/categories", undefined, { auth: false });
  const { data, loading, error, reload } = useApi(
    "/packages",
    { search: q, category, minPrice, maxPrice, sort, page, limit: 9 },
    { auth: false }
  );

  const hasFilters = q || category || minPrice || maxPrice || sort;
  const clear = () => {
    setSearchText("");
    setMin("");
    setMax("");
    router.replace(pathname, { scroll: false });
  };

  const applyPrice = (e) => {
    e.preventDefault();
    setParams({ minPrice: min, maxPrice: max });
  };

  return (
    <div>
      <div className="card-surface mb-8 grid gap-4 p-4 sm:p-5 lg:grid-cols-[1.4fr_1fr_1fr]">
        <label className="input input-bordered flex h-11 w-full max-w-none items-center gap-2">
          <Search size={17} className="text-base-content/50" />
          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search packages by name…"
            className="grow"
            aria-label="Search packages by name"
          />
        </label>

        <select
          className="select select-bordered h-11 w-full"
          value={category}
          onChange={(e) => setParams({ category: e.target.value })}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {(cats.data?.items || []).map((c) => (
            <option key={c._id} value={c.name}>{c.name}</option>
          ))}
        </select>

        <select
          className="select select-bordered h-11 w-full"
          value={sort}
          onChange={(e) => setParams({ sort: e.target.value })}
          aria-label="Sort packages"
        >
          <option value="">Newest first</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>

        <form onSubmit={applyPrice} className="flex flex-wrap items-center gap-2 lg:col-span-3">
          <span className="text-sm font-semibold text-secondary">Price per person (৳)</span>
          <input type="number" min="0" value={min} onChange={(e) => setMin(e.target.value)} placeholder="Min" className="input input-bordered h-10 w-28" aria-label="Minimum price" />
          <span className="text-base-content/50">–</span>
          <input type="number" min="0" value={max} onChange={(e) => setMax(e.target.value)} placeholder="Max" className="input input-bordered h-10 w-28" aria-label="Maximum price" />
          <button className="btn btn-secondary btn-sm h-10">Apply</button>
          {hasFilters && (
            <button type="button" onClick={clear} className="btn btn-ghost btn-sm h-10 text-error">
              <X size={15} /> Clear filters
            </button>
          )}
        </form>
      </div>

      <p className="mb-5 text-sm font-medium text-base-content/70" aria-live="polite">
        {loading ? "Searching…" : <><span className="font-semibold text-secondary">{data?.total ?? 0}</span> package{data?.total === 1 ? "" : "s"} available</>}
      </p>

      {loading ? (
        <CardSkeletonGrid count={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : data.items.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No packages match your search"
          message="Try a different keyword, widen the price range or clear your filters."
          action={hasFilters && <button onClick={clear} className="btn btn-primary btn-sm">Clear filters</button>}
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((p) => (
              <PackageCard key={p._id} pkg={p} href={`${detailBase}/${p._id}`} />
            ))}
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onChange={(p) => setParams({ page: String(p) })} />
        </>
      )}
    </div>
  );
}
