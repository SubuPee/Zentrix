import { Link, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { useCatalog } from "@/lib/catalog";
import { content, SiteLink } from "@/lib/content";
import { inr } from "@/lib/products";
import { cn } from "@/lib/utils";
import { Btn } from "./ui-bits";
import { Rolling } from "./motion";

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-1.5 text-xl font-extrabold tracking-tight">
      <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary text-sm text-primary-foreground">Z</span>zentrix
    </Link>
  );
}

/* The header and footer links are edited in the dashboard: Storefront › Navigation. */
const navLink = "relative py-1 text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-primary";
export function Header() {
  const { scrollY } = useScroll();
  const [small, setSmall] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setSmall(v > 40));
  const { lines, setOpen, bump, wishlist } = useCart();
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const [search, setSearch] = useState(false);
  const { nav } = useCatalog();
  return (
    <>
      <motion.header animate={{ paddingTop: small ? 8 : 18, paddingBottom: small ? 8 : 18 }} transition={{ duration: 0.3 }} className={cn("sticky top-0 z-40 transition-colors", small && "glass shadow-soft")}>
        <div className="mx-auto flex max-w-7xl items-center gap-8 px-5">
          <Logo />
          <nav className="hidden gap-6 text-sm font-medium md:flex">
            {nav.header.map((n, i) => /^\/[^?#]*$/.test(n.href)
              ? <Link key={i} to={n.href as "/"} activeOptions={{ exact: true }} className={navLink}>{n.label}</Link>
              : <a key={i} href={n.href} className={navLink}>{n.label}</a>)}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={() => setSearch(true)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-secondary" aria-label="Search">⌕</button>
            <Link to="/tracking" className="hidden h-10 place-items-center rounded-full px-3 text-sm hover:bg-secondary sm:grid">Track</Link>
            <Link to="/saved" className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-secondary" aria-label="Saved items">
              ♡
              {wishlist.length > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">{wishlist.length}</span>}
            </Link>
            <motion.button id="cart-icon" key={bump} animate={bump ? { scale: [1, 1.3, 0.9, 1] } : {}} transition={{ duration: 0.5 }} onClick={() => setOpen(true)} className="relative grid h-10 w-10 place-items-center rounded-full bg-ink text-ink-foreground" aria-label="Cart">
              🛍
              {count > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground"><Rolling value={count} /></span>}
            </motion.button>
          </div>
        </div>
      </motion.header>
      <SearchOverlay open={search} onClose={() => setSearch(false)} />
      <CartDrawer />
    </>
  );
}

function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [advanced, setAdvanced] = useState(false);
  const [category, setCategory] = useState("All");
  const [brand, setBrand] = useState("All");
  const { products } = useCatalog();
  const highest = Math.max(2000, Math.ceil(Math.max(0, ...products.map((p) => p.price)) / 1000) * 1000);
  const [maxPrice, setMaxPrice] = useState(highest);
  const nav = useNavigate();
  const categories = [...new Set(products.map((product) => product.category))];
  const brands = [...new Set(products.map((product) => product.brand))];
  const res = products.filter((p) =>
    (p.name + p.brand + p.type).toLowerCase().includes(q.toLowerCase())
    && (category === "All" || p.category === category)
    && (brand === "All" || p.brand === brand)
    && p.price <= maxPrice,
  );
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div onClick={(e) => e.stopPropagation()} initial={{ scaleX: 0.3, opacity: 0, y: -20 }} animate={{ scaleX: 1, opacity: 1, y: 0 }} exit={{ scaleX: 0.3, opacity: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className="mx-auto mt-20 max-w-2xl origin-top-right rounded-3xl bg-card p-4 shadow-lift">
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search jackets, dresses, brands…" className="h-14 w-full rounded-2xl bg-muted px-5 outline-none" />
            <button onClick={() => setAdvanced((value) => !value)} className="mt-3 text-xs font-semibold text-primary">{advanced ? "Hide advanced search −" : "Advanced search +"}</button>
            <AnimatePresence initial={false}>
              {advanced && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="grid grid-cols-2 gap-3 overflow-hidden pt-2">
                  <label className="text-xs font-semibold">Category
                    <select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-1 h-10 w-full rounded-xl border bg-background px-2 text-sm font-normal">
                      {["All", ...categories].map((item) => <option key={item}>{item}</option>)}
                    </select>
                  </label>
                  <label className="text-xs font-semibold">Brand
                    <select value={brand} onChange={(event) => setBrand(event.target.value)} className="mt-1 h-10 w-full rounded-xl border bg-background px-2 text-sm font-normal">
                      {["All", ...brands].map((item) => <option key={item}>{item}</option>)}
                    </select>
                  </label>
                  <label className="col-span-2 text-xs font-semibold">Maximum price · {inr(maxPrice)}
                    <input type="range" min="500" max={highest} step="100" value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))} className="mt-2 block w-full accent-primary" />
                  </label>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="mt-3 space-y-1">
              {res.slice(0, 5).map((p, i) => (
                <motion.button key={p.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.06 }} onClick={() => { onClose(); nav({ to: "/product/$id", params: { id: p.id } }); }} className="flex w-full items-center gap-3 rounded-2xl p-2 text-left hover:bg-muted">
                  <img src={p.images[0]} alt="" className="h-12 w-10 rounded-lg object-cover" />
                  <span className="text-sm font-medium">{p.name}</span>
                  <span className="ml-auto text-sm text-muted-foreground">{inr(p.price)}</span>
                </motion.button>
              ))}
              {!res.length && <p className="px-3 py-5 text-center text-sm text-muted-foreground">No products match those search filters.</p>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CartDrawer() {
  const { open, setOpen, lines, setQty, remove, subtotal } = useCart();
  const nav = useNavigate();
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 bg-ink/30 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
          <motion.aside onClick={(e) => e.stopPropagation()} initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 300, damping: 32 }} className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-background p-6 shadow-lift">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">Your bag</h3>
              <button onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-secondary">✕</button>
            </div>
            <div className="mt-6 flex-1 space-y-3 overflow-auto">
              {lines.length === 0 && <p className="text-sm text-muted-foreground">Your bag is empty.</p>}
              <AnimatePresence>
                {lines.map((l, i) => (
                  <motion.div key={l.id + l.size + l.color} layout initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0, transition: { delay: i * 0.07 } }} exit={{ opacity: 0, height: 0, marginTop: 0 }} className="flex gap-3 overflow-hidden rounded-2xl bg-card p-3 shadow-soft">
                    <img src={l.product.images[0]} alt="" className="h-20 w-16 rounded-xl object-cover" />
                    <div className="flex-1 text-sm">
                      <p className="font-semibold">{l.product.name}</p>
                      <p className="text-xs text-muted-foreground">{l.color} · {l.size}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <button onClick={() => setQty(i, l.qty - 1)} className="h-7 w-7 rounded-full border">−</button>
                        <Rolling value={l.qty} />
                        <button onClick={() => setQty(i, l.qty + 1)} className="h-7 w-7 rounded-full border">+</button>
                        <button onClick={() => remove(i)} className="ml-auto text-xs text-muted-foreground hover:text-destructive">Remove</button>
                      </div>
                    </div>
                    <span className="text-sm font-bold">{inr(l.price * l.qty)}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <div className="border-t pt-4">
              <div className="flex justify-between font-bold"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Btn variant="outline" onClick={() => { setOpen(false); nav({ to: "/cart" }); }}>View bag</Btn>
                <Btn disabled={!lines.length} onClick={() => { setOpen(false); nav({ to: "/checkout" }); }}>Checkout</Btn>
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Footer() {
  const catalog = useCatalog();
  const words = content(catalog, "footer");
  return (
    <footer className="mt-24 bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4">
        <div>
          <p className="text-xl font-extrabold">zentrix</p>
          <p className="mt-3 text-sm opacity-60">{words.tagline}</p>
        </div>
        {catalog.nav.footer.map((column, c) => (
          <div key={c}>
            <p className="font-semibold">{column.label}</p>
            <div className="mt-3 flex flex-col gap-2 text-sm opacity-60">
              {column.children.map((l, i) => <SiteLink key={i} href={l.href} className="hover:text-primary hover:opacity-100">{l.label}</SiteLink>)}
            </div>
          </div>
        ))}
      </div>
      <p className="border-t border-ink-foreground/10 py-5 text-center text-xs opacity-50">{words.copyright}</p>
    </footer>
  );
}
