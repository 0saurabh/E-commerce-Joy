import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { ProductCard, ProductCardSkeleton } from "@/components/ProductCard";
import { EmptyState } from "@/components/EmptyState";
import { ProductService } from "@/utils/services";
import { categories } from "@/utils/mockData";
import type { Product } from "@/utils/types";
import { formatCurrency } from "@/utils/format";

type Search = {
  q?: string; category?: string; sort?: "newest" | "price-asc" | "price-desc" | "rating";
  page?: number; min?: number; max?: number; rating?: number;
};

export const Route = createFileRoute("/shop")({
  head: () => ({ meta: [{ title: "Shop — ToyTreasure" }, { name: "description", content: "Browse all premium toys." }] }),
  validateSearch: (s: Record<string, unknown>): Search => ({
    q: typeof s.q === "string" ? s.q : undefined,
    category: typeof s.category === "string" ? s.category : undefined,
    sort: (s.sort as Search["sort"]) ?? "newest",
    page: typeof s.page === "number" ? s.page : 1,
    min: typeof s.min === "number" ? s.min : undefined,
    max: typeof s.max === "number" ? s.max : undefined,
    rating: typeof s.rating === "number" ? s.rating : undefined,
  }),
  component: Shop,
});

function Shop() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [items, setItems] = useState<Product[] | null>(null);
  const [total, setTotal] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const update = (patch: Partial<Search>) => navigate({ to: "/shop", search: { ...search, ...patch } });

  useEffect(() => {
    let alive = true;
    setItems(null);
    ProductService.list({
      q: search.q, category: search.category, sort: search.sort,
      minPrice: search.min, maxPrice: search.max, minRating: search.rating,
      page: search.page, pageSize: 12,
    }).then((res) => { if (alive) { setItems(res.items); setTotal(res.total); } });
    return () => { alive = false; };
  }, [search.q, search.category, search.sort, search.min, search.max, search.rating, search.page]);

  const totalPages = Math.max(1, Math.ceil(total / 12));
  const activeCat = useMemo(() => categories.find((c) => c.slug === search.category), [search.category]);

  return (
    <SiteLayout>
      <section className="bg-gradient-hero">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{activeCat?.name ?? "All Toys"}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{total} {total === 1 ? "toy" : "toys"} {search.q ? `matching "${search.q}"` : "available"}</p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[260px_1fr] lg:px-8">
        {/* Filters */}
        <aside className={`lg:sticky lg:top-24 lg:self-start ${filtersOpen ? "fixed inset-0 z-50 bg-foreground/40 lg:static lg:bg-transparent" : "hidden lg:block"}`} onClick={() => setFiltersOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="ml-auto h-full w-80 max-w-[85vw] overflow-y-auto rounded-l-3xl bg-background p-6 shadow-pop lg:ml-0 lg:h-auto lg:w-auto lg:rounded-3xl lg:border lg:border-border lg:shadow-soft">
            <div className="flex items-center justify-between lg:hidden">
              <h3 className="font-display font-extrabold">Filters</h3>
              <button onClick={() => setFiltersOpen(false)} className="grid h-9 w-9 place-items-center rounded-full bg-secondary"><X className="h-4 w-4" /></button>
            </div>

            <FilterGroup title="Category">
              <button onClick={() => update({ category: undefined, page: 1 })} className={chip(!search.category)}>All</button>
              {categories.map((c) => (
                <button key={c._id} onClick={() => update({ category: c.slug, page: 1 })} className={chip(search.category === c.slug)}>{c.name}</button>
              ))}
            </FilterGroup>

            <FilterGroup title="Price">
              <div className="space-y-2">
                {[[0,500],[500,1000],[1000,2000],[2000,5000]].map(([min,max]) => (
                  <button key={`${min}-${max}`} onClick={() => update({ min, max, page: 1 })} className={`block w-full rounded-xl px-3 py-2 text-left text-sm ${search.min === min && search.max === max ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground hover:bg-secondary/80"}`}>
                    {formatCurrency(min)} – {formatCurrency(max)}
                  </button>
                ))}
                {(search.min || search.max) && (
                  <button onClick={() => update({ min: undefined, max: undefined, page: 1 })} className="text-xs text-muted-foreground hover:underline">Clear price</button>
                )}
              </div>
            </FilterGroup>

            <FilterGroup title="Rating">
              {[4, 3, 2].map((r) => (
                <button key={r} onClick={() => update({ rating: r, page: 1 })} className={chip(search.rating === r)}>{r}★ & up</button>
              ))}
              {search.rating && <button onClick={() => update({ rating: undefined, page: 1 })} className="text-xs text-muted-foreground hover:underline">Clear rating</button>}
            </FilterGroup>
          </div>
        </aside>

        <div>
          <div className="mb-5 flex items-center justify-between gap-3">
            <button onClick={() => setFiltersOpen(true)} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-bold lg:hidden">
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </button>
            <select
              value={search.sort ?? "newest"}
              onChange={(e) => update({ sort: e.target.value as Search["sort"], page: 1 })}
              className="ml-auto rounded-full border border-border bg-card px-4 py-2 text-sm font-bold"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top rated</option>
            </select>
          </div>

          {items === null ? (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : items.length === 0 ? (
            <EmptyState title="No toys match those filters" description="Try clearing some filters or browsing all categories." />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
              </div>
              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-1">
                  {Array.from({ length: totalPages }).map((_, i) => {
                    const pg = i + 1;
                    return (
                      <button key={pg} onClick={() => update({ page: pg })} className={`h-10 min-w-10 rounded-full px-3 text-sm font-bold ${pg === (search.page ?? 1) ? "bg-primary text-primary-foreground" : "bg-secondary hover:bg-secondary/80"}`}>{pg}</button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </SiteLayout>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h4 className="mb-3 font-display text-sm font-extrabold uppercase tracking-wide text-foreground">{title}</h4>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
const chip = (active: boolean) =>
  `rounded-full px-3 py-1.5 text-xs font-bold ${active ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground hover:bg-secondary/80"}`;
