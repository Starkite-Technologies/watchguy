"use client";
import { useT, usePrice } from "./locale";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Camera,
  Search,
  SlidersHorizontal,
  X,
  Plus,
} from "lucide-react";
import type { Watch } from "@/lib/types";
import { filterWatches, isNewIn, money, type Filters } from "@/lib/demo";
import { photoAlt } from "@/lib/photos";

export type BrandCount = { brand: string; count: number };
const CONDITIONS = ["Unworn", "Excellent", "Very good", "Good", "Fair"];
const SORTS = [
  ["newest", "Newest in"],
  ["price-low", "Price: low to high"],
  ["price-high", "Price: high to low"],
  ["brand-az", "Brand: A to Z"],
] as const;

export function WatchCard({
  watch,
  index = 0,
}: {
  watch: Watch;
  index?: number;
}) {
  const t = useT();
  const price = usePrice();
  const href = "/watches/" + watch.slug;
  const photos = watch.imageCount ?? watch.images.length;
  const badge =
    watch.availability === "SOLD"
      ? { text: "Sold", tone: "sold" }
      : watch.availability === "RESERVED"
      ? { text: "Reserved", tone: "reserved" }
      : watch.demo
        ? { text: "Demo", tone: "demo" }
        : isNewIn(watch)
          ? { text: "New in", tone: "new" }
          : null;
  const extras = [
    watch.year ? String(watch.year) : "",
    t(watch.condition),
    watch.box && watch.papers ? t("Box and papers") : watch.box ? t("Box") : "",
  ].filter(Boolean);
  return (
    <article
      className={"lt-card" + (watch.availability === "SOLD" ? " is-sold" : "")}
    >
      <Link
        className="lt-card-photo"
        href={href}
        aria-label={t("View {name}", { name: watch.brand + " " + watch.model })}
      >
        {watch.images[0] ? (
          <img
            src={watch.images[0]}
            alt={
              watch.demo
                ? t("Sample image for {model}", { model: watch.model })
                : photoAlt(watch, 0)
            }
            loading={index < 4 ? "eager" : "lazy"}
          />
        ) : (
          <span className="lt-card-nophoto">{t("Photo coming soon")}</span>
        )}
        {badge && (
          <span className={"lt-badge lt-badge-" + badge.tone}>
            {t(badge.text)}
          </span>
        )}
        {photos > 1 && (
          <span className="lt-photo-count" aria-label={t("{n} photos", { n: photos })}>
            <Camera size={13} aria-hidden="true" /> {photos}
          </span>
        )}
      </Link>
      <div className="lt-card-body">
        <h3 className="lt-card-title">
          <Link href={href}>
            <span>{watch.brand}</span>
            <span className="lt-sep" aria-hidden="true">
              {" "}
              -{" "}
            </span>
            <span>{watch.model}</span>
            {watch.reference && (
              <>
                <span className="lt-sep" aria-hidden="true">
                  {" "}
                  -{" "}
                </span>
                <span>{watch.reference}</span>
              </>
            )}
          </Link>
        </h3>
        <p className="lt-card-meta">{extras.join(" · ")}</p>
        <p className="lt-card-price">
          {watch.availability === "SOLD" ? t("Sold") : price(watch.price)}
        </p>
      </div>
    </article>
  );
}

const defaults = (brand = "All brands", search = ""): Filters => ({
  brand,
  search,
  condition: "All conditions",
  availability: "All availability",
  boxPapers: false,
  sort: "newest",
});

export function Catalogue({
  watches,
  compact = false,
  initialBrand = "All brands",
  initialSearch = "",
  focusSearch = false,
  remote = false,
  initialTotal = watches.length,
  allBrands = [],
  brandCounts = [],
}: {
  watches: Watch[];
  compact?: boolean;
  initialBrand?: string;
  initialSearch?: string;
  focusSearch?: boolean;
  remote?: boolean;
  initialTotal?: number;
  allBrands?: string[];
  brandCounts?: BrandCount[];
}) {
  const [filters, setFilters] = useState<Filters>(
      defaults(initialBrand, initialSearch),
    ),
    [shown, setShown] = useState(compact ? 8 : 24),
    [panelOpen, setPanelOpen] = useState(false),
    input = useRef<HTMLInputElement>(null);
  const t = useT();
  useEffect(() => {
    if (focusSearch) input.current?.focus();
  }, [focusSearch]);
  const [rows, setRows] = useState(watches),
    [total, setTotal] = useState(initialTotal),
    [page, setPage] = useState(1),
    [loading, setLoading] = useState(false),
    [loadError, setLoadError] = useState("");
  const first = useRef(true);
  useEffect(() => {
    if (!remote) return;
    if (first.current) {
      first.current = false;
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setLoadError("");
      try {
        const query = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== "" && value !== false)
            query.set(key, String(value));
        });
        query.set("page", String(page));
        const response = await fetch("/api/watches?" + query, {
          signal: controller.signal,
        });
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.error || t("The watches couldn't be loaded."));
        setRows((previous) =>
          page === 1 ? result.watches : [...previous, ...result.watches],
        );
        setTotal(result.total);
        // Keep the address shareable: /collection?brand=Rolex
        const url = new URL(window.location.href);
        if (filters.brand && filters.brand !== "All brands")
          url.searchParams.set("brand", filters.brand);
        else url.searchParams.delete("brand");
        window.history.replaceState(null, "", url);
      } catch (error) {
        if (!controller.signal.aborted)
          setLoadError(
            error instanceof Error ? error.message : t("Try again in a moment."),
          );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 220);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [filters, page, remote]);
  const filtered = useMemo(
    () => filterWatches(watches, filters),
    [watches, filters],
  );
  const visible = remote ? rows : filtered;
  const count = remote ? total : visible.length;
  const counts: BrandCount[] = brandCounts.length
    ? brandCounts
    : (remote ? allBrands : [...new Set(watches.map((w) => w.brand))]).map(
        (brand) => ({
          brand,
          count: watches.filter((w) => w.brand === brand).length,
        }),
      );
  const totalAll = counts.reduce((sum, b) => sum + b.count, 0);
  function set<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((f) => ({ ...f, [key]: value }));
    setShown(compact ? 8 : 24);
    setPage(1);
  }
  const clear = () => {
    setFilters(defaults());
    setShown(compact ? 8 : 24);
    setPage(1);
  };
  const active =
    (filters.brand !== "All brands" ? 1 : 0) +
    (filters.condition !== "All conditions" ? 1 : 0) +
    (filters.availability !== "All availability" ? 1 : 0) +
    (filters.boxPapers ? 1 : 0) +
    (filters.minPrice !== undefined ? 1 : 0) +
    (filters.maxPrice !== undefined ? 1 : 0) +
    (filters.search ? 1 : 0);

  const grid = (
    <div
      aria-busy={loading}
      className={"lt-grid " + (compact ? "lt-grid-compact" : "")}
    >
      {(remote ? visible : visible.slice(0, shown)).map((w, i) => (
        <WatchCard key={w.id} watch={w} index={i} />
      ))}
      {!visible.length && (
        <div className="lt-empty">
          <h3>{t("No watches match those filters")}</h3>
          <p>
            {t(
              "Try a different brand or price range. New watches are listed regularly.",
            )}
          </p>
          <button className="lt-button" onClick={clear}>
            {t("Clear filters")}
          </button>
        </div>
      )}
    </div>
  );

  if (compact)
    return (
      <>
        {grid}
        <div className="lt-more">
          <Link href="/collection" className="lt-link">
            {t("Browse all watches")} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </>
    );

  return (
    <div className="lt-browse">
      <aside
        className={"lt-sidebar " + (panelOpen ? "open" : "")}
        aria-label={t("Filters")}
      >
        <div className="lt-sidebar-head">
          <h2>{t("Filters")}</h2>
          <button
            className="lt-icon-button"
            onClick={() => setPanelOpen(false)}
            aria-label={t("Close filters")}
          >
            <X size={18} />
          </button>
        </div>
        <label className="lt-search">
          <Search size={16} aria-hidden="true" />
          <input
            ref={input}
            value={filters.search}
            onChange={(e) => set("search", e.target.value)}
            placeholder={t("Brand, model or reference")}
            aria-label={t("Search watches")}
          />
          {filters.search && (
            <button onClick={() => set("search", "")} aria-label={t("Clear search")}>
              <X size={14} />
            </button>
          )}
        </label>
        <section className="lt-filter-group">
          <h3>{t("Shop by brand")}</h3>
          <ul className="lt-brand-list">
            <li>
              <button
                className={filters.brand === "All brands" ? "active" : ""}
                aria-pressed={filters.brand === "All brands"}
                onClick={() => set("brand", "All brands")}
              >
                {t("All brands")} <span>{totalAll}</span>
              </button>
            </li>
            {counts.map((b) => (
              <li key={b.brand}>
                <button
                  className={filters.brand === b.brand ? "active" : ""}
                  aria-pressed={filters.brand === b.brand}
                  onClick={() => set("brand", b.brand)}
                >
                  {b.brand} <span>{b.count}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="lt-filter-group">
          <h3>{t("Condition")}</h3>
          <select
            aria-label={t("Condition")}
            value={filters.condition}
            onChange={(e) => set("condition", e.target.value)}
          >
            <option value="All conditions">{t("All conditions")}</option>
            {CONDITIONS.map((c) => (
              <option key={c} value={c}>
                {t(c)}
              </option>
            ))}
          </select>
        </section>
        <section className="lt-filter-group">
          <h3>{t("Price (N$)")}</h3>
          <div className="lt-price-range">
            <input
              type="number"
              min="0"
              inputMode="numeric"
              aria-label={t("Minimum price")}
              value={filters.minPrice ?? ""}
              onChange={(e) =>
                set(
                  "minPrice",
                  e.target.value ? Number(e.target.value) : undefined,
                )
              }
              placeholder={t("Min")}
            />
            <span aria-hidden="true">–</span>
            <input
              type="number"
              min="0"
              inputMode="numeric"
              aria-label={t("Maximum price")}
              value={filters.maxPrice ?? ""}
              onChange={(e) =>
                set(
                  "maxPrice",
                  e.target.value ? Number(e.target.value) : undefined,
                )
              }
              placeholder={t("Max")}
            />
          </div>
        </section>
        <section className="lt-filter-group">
          <h3>{t("More")}</h3>
          <label className="lt-check">
            <input
              type="checkbox"
              checked={!!filters.boxPapers}
              onChange={(e) => set("boxPapers", e.target.checked)}
            />
            {t("Box and papers")}
          </label>
        </section>
        <section className="lt-filter-group">
          <h3>{t("Status")}</h3>
          {(
            [
              ["All availability", "Available and reserved"],
              ["AVAILABLE", "Available only"],
              ["WITH_SOLD", "Include sold watches"],
            ] as const
          ).map(([value, label]) => (
            <label className="lt-check" key={value}>
              <input
                type="radio"
                name="status"
                checked={filters.availability === value}
                onChange={() => set("availability", value)}
              />
              {t(label)}
            </label>
          ))}
        </section>
        {active > 0 && (
          <button className="lt-clear" onClick={clear}>
            {t("Clear all filters")}
          </button>
        )}
        <button
          className="lt-button lt-sidebar-done"
          onClick={() => setPanelOpen(false)}
        >
          {count === 1
            ? t("Show 1 watch")
            : t("Show {n} watches", { n: count })}
        </button>
      </aside>
      <div className="lt-results">
        <div className="lt-toolbar">
          <p className="lt-count" aria-live="polite">
            {count === 1 ? t("1 result") : t("{n} results", { n: count })}
            {loading ? " · " + t("updating") : ""}
          </p>
          <div className="lt-toolbar-actions">
            <button
              className="lt-filter-toggle"
              onClick={() => setPanelOpen(true)}
              aria-expanded={panelOpen}
            >
              <SlidersHorizontal size={15} aria-hidden="true" /> {t("Filters")}
              {active > 0 && <span className="lt-dot">{active}</span>}
            </button>
            <label className="lt-sort">
              <span>{t("Sort")}</span>
              <select
                value={filters.sort}
                onChange={(e) => set("sort", e.target.value)}
              >
                {SORTS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {t(label)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        {loadError && (
          <p className="form-error" role="alert">
            {loadError}
          </p>
        )}
        {grid}
        {(remote ? rows.length < total : visible.length > shown) && (
          <div className="lt-more">
            <button
              className="lt-button lt-button-outline"
              disabled={loading}
              onClick={() =>
                remote ? setPage((p) => p + 1) : setShown((n) => n + 24)
              }
            >
              {t("Show more watches")} <Plus size={15} aria-hidden="true" />
            </button>
          </div>
        )}
        {watches.some((w) => w.demo) && (
          <p className="lt-demo-note">
            {t("Demo listings with illustrative photos, for preview only.")}
          </p>
        )}
      </div>
    </div>
  );
}
