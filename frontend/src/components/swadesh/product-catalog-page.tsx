"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";

import { ProductCard } from "@/components/swadesh/product-card";
import { getProducts } from "@/lib/api";
import { mockProductsResponse } from "@/lib/mock-data";
import type { Product } from "@/lib/types";

type CatalogPageProps = {
  initialProducts: Product[];
  initialFilters?: {
    q?: string;
    category?: string;
    state?: string;
  };
};

const featureOptions = [
  { value: "ar", label: "AR" },
  { value: "video", label: "Video" },
  { value: "gi", label: "GI" },
  { value: "organic", label: "Organic" }
];

export function ProductCatalogPage({ initialProducts, initialFilters }: CatalogPageProps) {
  const [items, setItems] = useState<Product[]>(initialProducts);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("popularity");
  const [searchQuery, setSearchQuery] = useState(initialFilters?.q ?? "");
  const [category, setCategory] = useState(initialFilters?.category ?? "");
  const [stateFilter, setStateFilter] = useState(initialFilters?.state ?? "");
  const [priceBand, setPriceBand] = useState("");
  const [features, setFeatures] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const query = useMemo(() => {
    const [minPrice, maxPrice] = priceBand.split("-").map((value) => (value ? Number(value) : undefined));
    return {
      q: searchQuery,
      sort,
      category,
      state: stateFilter,
      min_price: minPrice,
      max_price: maxPrice,
      page: 1,
      page_size: 24,
      ...(features.length ? { features: features[0] } : {})
    };
  }, [category, features, priceBand, searchQuery, sort, stateFilter]);

  useEffect(() => {
    const timeout = window.setTimeout(async () => {
      setLoading(true);
      const response = await getProducts(query as Record<string, string | number | undefined>);
      setItems(response.items.length ? response.items : mockProductsResponse.items);
      setPage(1);
      setLoading(false);
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setPage((current) => Math.min(current + 1, Math.ceil(items.length / 12)));
        }
      });
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [items.length]);

  const visible = items.slice(0, page * 12);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
      <div className="grid gap-8 xl:grid-cols-[280px_1fr]">
        <aside className="accent-panel h-fit p-5">
          <p className="text-xs uppercase tracking-[0.24em] text-brand.turmeric">Filters</p>
          <div className="mt-6 space-y-5 text-sm">
            <label className="grid gap-2">
              <span className="text-brand.ivory/70">Search</span>
              <div className="flex items-center border border-brand.brass/25 bg-black/10 px-3">
                <Search className="h-4 w-4 text-brand.ivory/45" />
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  className="w-full bg-transparent px-3 py-3 text-brand.ivory outline-none"
                  placeholder="indigo decor"
                />
              </div>
            </label>
            <label className="grid gap-2">
              <span className="text-brand.ivory/70">Category</span>
              <input value={category} onChange={(event) => setCategory(event.target.value)} className="border border-brand.brass/25 bg-black/10 px-3 py-3 text-brand.ivory" placeholder="fashion" />
            </label>
            <label className="grid gap-2">
              <span className="text-brand.ivory/70">State</span>
              <input value={stateFilter} onChange={(event) => setStateFilter(event.target.value)} className="border border-brand.brass/25 bg-black/10 px-3 py-3 text-brand.ivory" placeholder="Rajasthan" />
            </label>
            <label className="grid gap-2">
              <span className="text-brand.ivory/70">Price Band</span>
              <select value={priceBand} onChange={(event) => setPriceBand(event.target.value)} className="border border-brand.brass/25 bg-black/10 px-3 py-3 text-brand.ivory">
                <option value="">All</option>
                <option value="100000-500000">Rs 1k-5k</option>
                <option value="500000-1500000">Rs 5k-15k</option>
                <option value="1500000-5000000">Rs 15k+</option>
              </select>
            </label>
            <div className="grid gap-2">
              <span className="text-brand.ivory/70">Features</span>
              <div className="flex flex-wrap gap-2">
                {featureOptions.map((feature) => (
                  <button
                    key={feature.value}
                    type="button"
                    onClick={() =>
                      setFeatures((current) =>
                        current.includes(feature.value)
                          ? current.filter((value) => value !== feature.value)
                          : [...current, feature.value]
                      )
                    }
                    className={`px-3 py-2 text-xs uppercase tracking-[0.2em] ${
                      features.includes(feature.value)
                        ? "bg-brand.turmeric text-brand.indigo"
                        : "border border-brand.brass/25 text-brand.ivory/70"
                    }`}
                  >
                    {feature.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        <section>
          <div className="mb-6 flex flex-col gap-4 border-b border-brand.brass/20 pb-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-brand.turmeric">The Bazaar</p>
              <h1 className="font-display text-5xl italic text-brand.ivory">Curated collections.</h1>
              {searchQuery ? <p className="mt-2 text-sm text-brand.ivory/60">Searching for &quot;{searchQuery}&quot;</p> : null}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs uppercase tracking-[0.24em] text-brand.ivory/55">{items.length} artifacts</span>
              <label className="flex items-center gap-2 border border-brand.brass/20 px-3 py-3 text-sm text-brand.ivory">
                Sort
                <select value={sort} onChange={(event) => setSort(event.target.value)} className="bg-transparent outline-none">
                  <option value="popularity">Popularity</option>
                  <option value="price_low_high">Price Low-High</option>
                  <option value="newest">Newest</option>
                </select>
                <ChevronDown className="h-4 w-4" />
              </label>
            </div>
          </div>

          {loading ? <div className="mb-5 h-2 w-full skeleton-sheen" /> : null}

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index < 2} />
            ))}
          </div>
          <div ref={loadMoreRef} className="h-10" />
        </section>
      </div>
    </div>
  );
}
