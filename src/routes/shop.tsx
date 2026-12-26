import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useCatalog } from "@/lib/catalog";
import { inr } from "@/lib/products";
import { CardSkeleton, ProductCard } from "@/components/ProductCard";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop all — Zentrix" },
      { name: "description", content: "Browse jackets, knitwear, dresses and more. Filter by brand, category and price." },
      { property: "og:title", content: "Shop all — Zentrix" },
      { property: "og:description", content: "Browse jackets, knitwear, dresses and more." },
    ],
  }),
  component: Shop,
});

const sorts = ["Featured", "Price: Low to High", "Price: High to Low", "Top rated"];

function Shop() {
  const { products } = useCatalog();
  const cats = ["All", ...new Set(products.map((product) => product.category))];
  const brands = [...new Set(products.map((product) => product.brand))];
  const prices = products.map((product) => product.price);
  const lowest = Math.floor(Math.min(1500, ...prices) / 500) * 500;
  const highest = Math.max(lowest + 1000, Math.ceil(Math.max(0, ...prices) / 1000) * 1000);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const [type, setType] = useState("All");
  const [sel, setSel] = useState<string[]>([]);
  const [max, setMax] = useState(highest);
  const [sort, setSort] = useState<string>("Featured");
  const [sortOpen, setSortOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 700); return () => clearTimeout(t); }, []);

  const types = ["All", ...new Set(products.map((product) => product.type))];
  let list = products.filter((p) =>
    (cat === "All" || p.category === cat)
    && (type === "All" || p.type === type)
    && (!sel.length || sel.includes(p.brand))
    && p.price <= max
    && `${p.name} ${p.brand} ${p.type}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  if (sort.includes("Low")) list = [...list].sort((a, b) => a.price - b.price);
  if (sort.includes("High")) list = [...list].sort((a, b) => b.price - a.price);
  if (sort.includes("rated")) list = [...list].sort((a, b) => b.rating - a.rating);

  const chips = [...(query.trim() ? [`Search: ${query.trim()}`] : []), ...(cat !== "All" ? [cat] : []), ...(type !== "All" ? [type] : []), ...sel, ...(max < highest ? [`Under ${inr(max)}`] : [])];

  return (
    <div className="mx-auto max-w-7xl px-5 pt-6">
      <p className="text-sm text-muted-foreground">Home / Shop</p>
      <h1 className="mt-2 text-4xl font-extrabold">Shop all</h1>
      <p className="mt-2 text-sm text-muted-foreground">Discover a considered edit of everyday favorites and statement pieces.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {cats.map((category) => <button key={category} onClick={() => setCat(category)} className={cn("rounded-full px-4 py-2 text-xs font-semibold transition-colors", cat === category ? "bg-primary text-primary-foreground" : "bg-card hover:bg-secondary")}>{category}</button>)}
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="h-fit space-y-6 rounded-3xl bg-card p-5 shadow-soft lg:sticky lg:top-24">
          <div>
            <p className="text-sm font-bold">Category</p>
            <div className="mt-3 flex gap-1 rounded-full bg-muted p-1">
              {cats.map((c) => (
                <button key={c} onClick={() => setCat(c)} className="relative flex-1 rounded-full py-1.5 text-xs font-semibold">
                  {cat === c && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 400, damping: 30 }} />}
                  <span className={cn("relative", cat === c && "text-primary-foreground")}>{c}</span>
                </button>
              ))}
            </div>
            <div>
              <p className="text-sm font-bold">Product type</p>
              <select value={type} onChange={(event) => setType(event.target.value)} className="mt-3 h-10 w-full rounded-xl border bg-background px-3 text-sm outline-none focus:border-primary">
                {types.map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>
          </div>
          <div>
            <p className="text-sm font-bold">Brand</p>
            <div className="mt-3 space-y-2">
              {brands.map((b) => (
                <label key={b} className="flex cursor-pointer items-center gap-3 text-sm">
                  <motion.span animate={{ scale: sel.includes(b) ? [1, 1.2, 1] : 1 }} className={cn("grid h-5 w-5 place-items-center rounded-md border text-[10px] text-primary-foreground", sel.includes(b) && "border-primary bg-primary")}>{sel.includes(b) && "✓"}</motion.span>
                  <input type="checkbox" className="hidden" checked={sel.includes(b)} onChange={() => setSel((s) => (s.includes(b) ? s.filter((x) => x !== b) : [...s, b]))} />
                  {b}
                </label>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-bold">Max price</p>
            <div className="relative mt-8">
              <motion.span className="absolute -top-7 -translate-x-1/2 rounded-md bg-ink px-2 py-0.5 text-[11px] font-semibold text-ink-foreground" animate={{ left: `${((max - lowest) / (highest - lowest)) * 100}%` }} transition={{ type: "spring", stiffness: 500, damping: 35 }}>{inr(max)}</motion.span>
              <input type="range" min={lowest} max={highest} step={100} value={max} onChange={(e) => setMax(+e.target.value)} className="w-full accent-primary" />
            </div>
          </div>
        </aside>
        <div>
          <label className="mb-4 flex h-12 items-center gap-3 rounded-2xl border bg-card px-4 shadow-soft">
            <span aria-hidden="true" className="text-lg text-muted-foreground">⌕</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products, brands, and more…" className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none" />
            {query && <button onClick={() => setQuery("")} className="text-xs font-semibold text-primary">Clear</button>}
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <AnimatePresence>
              {chips.map((c) => (
                <motion.span key={c} layout initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">{c}</motion.span>
              ))}
            </AnimatePresence>
            <span className="text-sm text-muted-foreground">{list.length} items</span>
            {chips.length > 0 && <button onClick={() => { setQuery(""); setCat("All"); setType("All"); setSel([]); setMax(highest); }} className="text-xs font-semibold text-primary">Clear all</button>}
            <div className="relative ml-auto">
              <button onClick={() => setSortOpen(!sortOpen)} className="rounded-full border bg-card px-4 py-2 text-sm">Sort: {sort} ⌄</button>
              <AnimatePresence>
                {sortOpen && (
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.18 }} className="absolute right-0 z-20 mt-2 w-56 origin-top-right rounded-2xl bg-card p-1.5 shadow-lift">
                    {sorts.map((s) => <button key={s} onClick={() => { setSort(s); setSortOpen(false); }} className={cn("block w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-muted", s === sort && "text-primary")}>{s}</button>)}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
          <motion.div layout className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
              : (
                <AnimatePresence mode="popLayout">
                  {list.map((p, i) => (
                    <motion.div key={p.id} layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.07, ease: [0.22, 1, 0.36, 1], duration: 0.5 } }} exit={{ opacity: 0, scale: 0.8 }}>
                      <ProductCard p={p} />
                      <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 text-xs font-medium text-muted-foreground">
                        <input
                          type="checkbox"
                          checked={compareIds.includes(p.id)}
                          disabled={!compareIds.includes(p.id) && compareIds.length >= 3}
                          onChange={() => setCompareIds((selected) => selected.includes(p.id) ? selected.filter((id) => id !== p.id) : [...selected, p.id])}
                          className="accent-primary"
                        />
                        Compare
                      </label>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
          </motion.div>
          {compareIds.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="fixed inset-x-0 bottom-4 z-30 mx-auto flex max-w-lg items-center justify-between gap-3 rounded-2xl bg-ink p-4 text-ink-foreground shadow-lift">
              <p className="text-sm font-semibold">{compareIds.length} of 3 products selected</p>
              <button onClick={() => setCompareIds([])} className="text-xs opacity-70 hover:opacity-100">Clear</button>
              {compareIds.length < 2
                ? <button disabled className="rounded-full bg-muted px-4 py-2 text-xs font-bold text-muted-foreground">Choose 2+</button>
                : <Link to="/compare" search={{ items: compareIds.join(",") }} className="rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">Compare</Link>}
            </motion.div>
          )}
          {!loading && !list.length && <p className="py-20 text-center text-muted-foreground">No products match these filters.</p>}
        </div>
      </div>
    </div>
  );
}
