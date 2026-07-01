"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import {
  CATEGORIES,
  COLOR_FILTERS,
  MATERIAL_FILTERS,
  PRICE_MAX,
  PRODUCTS,
} from "@/lib/catalog";
import type { CategoryId } from "@/lib/types";
import { ProductCard } from "@/components/product-card";

type Sort = "featured" | "price-asc" | "price-desc" | "rating";

const SORTS: { id: Sort; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "rating", label: "Top rated" },
];

export function ListingView() {
  const params = useSearchParams();
  const initialCategory = (params.get("category") as CategoryId | null) ?? "all";

  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryId | "all">(initialCategory);
  const [colors, setColors] = useState<string[]>([]);
  const [materials, setMaterials] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(PRICE_MAX);
  const [sort, setSort] = useState<Sort>("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Simulated fetch so skeleton states are visible
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(t);
  }, []);

  const results = useMemo(() => {
    let list = PRODUCTS.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (p.basePrice > maxPrice) return false;
      if (colors.length > 0 && !colors.some((c) => p.colorTags.includes(c))) return false;
      if (materials.length > 0 && !materials.some((m) => p.materialTags.includes(m)))
        return false;
      if (query) {
        const q = query.toLowerCase();
        if (
          !p.name.toLowerCase().includes(q) &&
          !p.tagline.toLowerCase().includes(q) &&
          !p.category.includes(q)
        )
          return false;
      }
      return true;
    });
    if (sort === "price-asc") list = [...list].sort((a, b) => a.basePrice - b.basePrice);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.basePrice - a.basePrice);
    if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [query, category, colors, materials, maxPrice, sort]);

  const activeFilterCount =
    colors.length + materials.length + (maxPrice < PRICE_MAX ? 1 : 0);

  const toggle = (list: string[], set: (v: string[]) => void, id: string) =>
    set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
          Color
        </p>
        <div className="flex flex-wrap gap-2">
          {COLOR_FILTERS.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-label={`Filter by ${c.label}`}
              aria-pressed={colors.includes(c.id)}
              onClick={() => toggle(colors, setColors, c.id)}
              className={clsx(
                "h-7 w-7 rounded-full border-2 transition-transform hover:scale-110",
                colors.includes(c.id)
                  ? "border-accent ring-2 ring-accent/30"
                  : "border-line",
              )}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
          Material
        </p>
        <div className="flex flex-wrap gap-1.5">
          {MATERIAL_FILTERS.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={materials.includes(m.id)}
              onClick={() => toggle(materials, setMaterials, m.id)}
              className={clsx(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                materials.includes(m.id)
                  ? "border-accent bg-accent text-accent-ink"
                  : "border-line bg-surface hover:border-accent",
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 flex justify-between text-xs font-semibold uppercase tracking-wider text-muted">
          <span>Max price</span>
          <span className="text-ink">${maxPrice}</span>
        </p>
        <input
          type="range"
          min={20}
          max={PRICE_MAX}
          step={10}
          value={maxPrice}
          aria-label="Maximum price"
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="cc-range"
        />
        <div className="mt-1 flex justify-between text-[10px] text-muted">
          <span>$20</span>
          <span>${PRICE_MAX}</span>
        </div>
      </div>
      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={() => {
            setColors([]);
            setMaterials([]);
            setMaxPrice(PRICE_MAX);
          }}
          className="text-xs font-semibold text-accent hover:underline"
        >
          Clear filters ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">Shop</h1>
        <p className="mt-1 text-sm text-muted">
          {PRODUCTS.length} products · synthetic demo catalog
        </p>
      </div>

      {/* Search + sort row */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 basis-56">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.3-4.3" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search headphones, cables…"
            className="w-full rounded-full border border-line bg-surface py-2.5 pl-10 pr-4 text-sm outline-none transition-colors placeholder:text-muted focus:border-accent"
          />
        </div>
        <select
          value={sort}
          aria-label="Sort products"
          onChange={(e) => setSort(e.target.value as Sort)}
          className="rounded-full border border-line bg-surface px-4 py-2.5 text-sm outline-none transition-colors focus:border-accent"
        >
          {SORTS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setFiltersOpen(!filtersOpen)}
          className={clsx(
            "rounded-full border px-4 py-2.5 text-sm font-medium transition-colors lg:hidden",
            activeFilterCount > 0 || filtersOpen
              ? "border-accent text-accent"
              : "border-line",
          )}
        >
          Filters{activeFilterCount > 0 ? ` · ${activeFilterCount}` : ""}
        </button>
      </div>

      {/* Category chips */}
      <div className="mb-6 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={clsx(
              "relative rounded-full px-4 py-2 text-sm font-medium transition-colors",
              category === cat.id
                ? "text-accent-ink"
                : "border border-line bg-surface text-muted hover:text-ink",
            )}
          >
            {category === cat.id && (
              <motion.span
                layoutId="cat-pill"
                className="absolute inset-0 rounded-full bg-accent"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative">{cat.label}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        {/* Filters: sidebar on desktop, collapsible on mobile */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-3xl border border-line bg-surface p-5">
            {filterPanel}
          </div>
        </aside>
        <AnimatePresence>
          {filtersOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden lg:hidden"
            >
              <div className="rounded-3xl border border-line bg-surface p-5">
                {filterPanel}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div>
          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-3xl border border-line bg-surface p-3">
                  <div className="cc-skeleton aspect-square rounded-2xl" />
                  <div className="cc-skeleton mt-3 h-4 w-2/3 rounded" />
                  <div className="cc-skeleton mt-2 h-3 w-1/2 rounded" />
                  <div className="cc-skeleton mt-4 h-9 rounded-full" />
                </div>
              ))}
            </div>
          ) : results.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-line py-20 text-center"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-2 text-muted">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.3-4.3M8 11h6" />
                </svg>
              </div>
              <p className="font-display text-lg font-semibold">No matches</p>
              <p className="max-w-xs text-sm text-muted">
                Try a different search term or clear some filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setColors([]);
                  setMaterials([]);
                  setMaxPrice(PRICE_MAX);
                  setCategory("all");
                }}
                className="mt-2 rounded-full border border-accent px-5 py-2 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-ink"
              >
                Reset everything
              </button>
            </motion.div>
          ) : (
            <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {results.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
