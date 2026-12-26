import { createFileRoute, notFound } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import { call, messageOf } from "@/lib/api";
import { useCatalog } from "@/lib/catalog";
import { days, getQuote, type DeliveryMethod } from "@/lib/orders";
import { defaultPick, inr, offPercent, ratingText, variantOf } from "@/lib/products";
import { Reviews, type Review } from "@/components/Reviews";
import { useCart } from "@/lib/cart";
import { Accordion, Btn, CheckDraw } from "@/components/ui-bits";
import { Counter, Reveal, SPRING } from "@/components/motion";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/product/$id")({
  loader: async ({ params, context }) => {
    const product = context.catalog.products.find((item) => item.id === params.id);
    if (!product) throw notFound();
    const reviews = await call<Review[]>(`/products/${product.pid}/reviews`);
    return { ...product, reviewList: reviews };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.name} — Zentrix` : "Product — Zentrix" },
      { name: "description", content: loaderData ? `${loaderData.name} by ${loaderData.brand}. Free delivery and easy returns.` : "Product details" },
      { property: "og:title", content: loaderData ? `${loaderData.name} — Zentrix` : "Product — Zentrix" },
      { property: "og:description", content: "Free delivery and easy returns at Zentrix." },
    ],
  }),
  component: PDP,
});

const guideSizes = ["XS", "S", "M", "L", "XL"];

function PDP() {
  const p = Route.useLoaderData();
  const { add } = useCart();
  const { products, checkout } = useCatalog();
  const first = defaultPick(p);
  const [img, setImg] = useState(0);
  const [color, setColor] = useState(first.color);
  const [size, setSize] = useState(first.size);
  const [added, setAdded] = useState(false);
  const [fly, setFly] = useState<{ x: number; y: number; tx: number; ty: number } | null>(null);
  const [lens, setLens] = useState<{ x: number; y: number } | null>(null);
  const [tab, setTab] = useState(0);
  const [pin, setPin] = useState("");
  const [delivery, setDelivery] = useState<DeliveryMethod[]>([]);
  const [pinError, setPinError] = useState("");
  const variant = variantOf(p, color, size);
  const price = variant?.price ?? p.price;
  const stock = variant?.stock ?? 0;
  const imgRef = useRef<HTMLDivElement>(null);
  const activeImage = p.images[img] ?? p.images[0];
  const bundle = products.filter((x) => x.id !== p.id && x.stock > 0).slice(0, 2);
  const [bsel, setBsel] = useState<string[]>(bundle.map((b) => b.id));
  const btotal = price + bundle.filter((b) => bsel.includes(b.id)).reduce((s, b) => s + b.price, 0);

  const onAdd = (e: React.MouseEvent) => {
    const r = imgRef.current!.getBoundingClientRect();
    const c = document.getElementById("cart-icon")!.getBoundingClientRect();
    setFly({ x: r.left + r.width / 2 - 40, y: r.top + r.height / 2 - 50, tx: c.left - 20, ty: c.top - 30 });
    void e;
    setTimeout(() => { add({ id: p.id, size, color }); setFly(null); }, 750);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const checkPin = async () => {
    setDelivery([]);
    setPinError("");
    if (pin.length !== 6 || !variant) return setPinError("Enter a 6-digit PIN code.");
    try {
      const items = [{ productId: p.pid, variantId: variant.id, qty: 1 }];
      const { methods } = await getQuote({ items, payment: "card", address: { pin } });
      if (methods.length) setDelivery(methods);
      else setPinError("We don't deliver to this PIN code yet.");
    } catch (cause) {
      setPinError(messageOf(cause));
    }
  };
  const canPayOnDelivery = checkout.codEnabled && price <= checkout.codMaxOrder && delivery.some((m) => m.codAllowed);

  return (
    <div className="mx-auto max-w-7xl px-5 pt-6">
      <div className="grid gap-10 md:grid-cols-2">
        <div className="flex gap-3">
          <div className="flex flex-col gap-3">
            {p.images.map((s, i) => (
              <button key={i} onClick={() => setImg(i)} className="relative h-24 w-20 overflow-hidden rounded-xl">
                <img src={s} alt="" className="h-full w-full object-cover" />
                {img === i && <motion.span layoutId="thumb" className="absolute inset-0 rounded-xl ring-2 ring-primary ring-inset" transition={SPRING} />}
              </button>
            ))}
          </div>
          <div
            ref={imgRef}
            className="relative flex-1 cursor-none overflow-hidden rounded-3xl bg-muted"
            onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setLens({ x: e.clientX - r.left, y: e.clientY - r.top }); }}
            onMouseLeave={() => setLens(null)}
          >
            <motion.div drag="x" dragConstraints={{ left: 0, right: 0 }} onDragEnd={(_, i) => { if (i.offset.x < -60) setImg((img + 1) % p.images.length); if (i.offset.x > 60) setImg((img + p.images.length - 1) % p.images.length); }} className="aspect-[3/4]">
              <AnimatePresence mode="popLayout">
                <motion.img key={img + color} {...(img === 0 ? { layoutId: `img-${p.id}` } : {})} src={activeImage} alt={p.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="absolute inset-0 h-full w-full object-cover" style={{ filter: p.colors[0] && color !== p.colors[0].name ? "saturate(0.6) hue-rotate(20deg)" : undefined }} />
              </AnimatePresence>
            </motion.div>
            {lens && imgRef.current && (
              <div className="pointer-events-none absolute h-36 w-36 rounded-full border-4 border-card shadow-lift" style={{ left: lens.x - 72, top: lens.y - 72, backgroundImage: `url(${activeImage})`, backgroundSize: `${imgRef.current.offsetWidth * 2.2}px auto`, backgroundPosition: `${-lens.x * 2.2 + 72}px ${-lens.y * 2.2 + 72}px` }} />
            )}
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{p.brand}</p>
          <h1 className="mt-1 text-4xl font-extrabold">{p.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{ratingText(p)}</p>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold">{inr(price)}</span>
            {offPercent(p) > 0 && <span className="text-muted-foreground line-through">{inr(p.mrp)}</span>}
            {offPercent(p) > 0 && <span className="font-bold text-success">{offPercent(p)}% off</span>}
          </div>
          {p.description && <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{p.description}</p>}

          <p className="mt-6 text-sm font-bold">Color: <span className="font-normal">{color}</span></p>
          <div className="mt-2 flex gap-3">
            {p.colors.map((c) => (
              <button key={c.name} onClick={() => setColor(c.name)} className="relative grid h-11 w-11 place-items-center">
                {color === c.name && <motion.span layoutId="swatch" className="absolute inset-0 rounded-full border-2 border-primary" transition={SPRING} />}
                <span className="h-8 w-8 rounded-full border" style={{ background: c.swatch }} />
              </button>
            ))}
          </div>

          <p className="mt-6 text-sm font-bold">Size</p>
          <div className="mt-2 flex gap-2">
            {p.sizes.map((s) => (
              <motion.button key={s} disabled={!variantOf(p, color, s)?.stock} whileTap={{ scale: 0.85 }} animate={{ scale: size === s ? 1.08 : 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }} onClick={() => setSize(s)} className={cn("h-11 min-w-12 rounded-xl border px-2 text-sm font-semibold disabled:text-muted-foreground disabled:line-through disabled:opacity-50", size === s ? "border-primary bg-primary text-primary-foreground" : "bg-card")}>{s}</motion.button>
            ))}
          </div>

          <div className="mt-5 flex items-center gap-2 text-sm">
            <motion.span animate={{ scale: [1, 1.6, 1], opacity: [1, 0.4, 1] }} transition={{ repeat: Infinity, duration: 1.6 }} className={cn("h-2.5 w-2.5 rounded-full", stock < 5 ? "bg-destructive" : "bg-success")} />
            {stock <= 0 ? "Sold out in this size" : stock < 5 ? `Hurry, only ${stock} left!` : "In stock"}
          </div>

          <div className="mt-6 flex gap-3">
            <Btn onClick={onAdd} disabled={stock <= 0} className="min-w-48 flex-1">
              <AnimatePresence mode="wait">
                {added ? <motion.span key="ok" initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center gap-2"><CheckDraw size={18} /> Added</motion.span> : <motion.span key="add" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Add to bag</motion.span>}
              </AnimatePresence>
            </Btn>
          </div>

          <div className="mt-6 rounded-2xl bg-card p-4 shadow-soft">
            <p className="text-sm font-bold">Check delivery</p>
            <div className="mt-2 flex gap-2">
              <input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="Enter pincode" className="h-10 flex-1 rounded-xl border bg-background px-3 text-sm outline-none focus:border-primary" />
              <button onClick={() => void checkPin()} className="rounded-xl bg-ink px-4 text-sm font-semibold text-ink-foreground">Check</button>
            </div>
            <AnimatePresence>
              {delivery.length > 0 && (
                <motion.ul initial={{ height: 0 }} animate={{ height: "auto" }} className="overflow-hidden text-sm">
                  {[...delivery.map((m) => `${m.name} · ${days(m)} · ${m.fee ? inr(m.fee) : "Free"}`), ...(canPayOnDelivery ? ["Cash on delivery available"] : [])].map((t, i) => (
                    <motion.li key={t} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.08 }} className="mt-2 flex gap-2"><span className="text-success">✓</span>{t}</motion.li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
            {pinError && <p role="alert" className="mt-2 text-sm text-destructive">{pinError}</p>}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <section className="mt-20">
        <div className="flex gap-6 border-b">
          {["Size guide", "Reviews", "Q&A"].map((t, i) => (
            <button key={t} onClick={() => setTab(i)} className={cn("relative pb-3 text-sm font-semibold", tab === i ? "text-foreground" : "text-muted-foreground")}>
              {t}
              {tab === i && <motion.span layoutId="tab-line" className="absolute inset-x-0 -bottom-px h-0.5 bg-primary" />}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }} className="py-8">
            {tab === 0 && (
              <div className="grid items-center gap-8 md:grid-cols-2">
                <svg viewBox="0 0 200 200" className="mx-auto h-64 text-foreground">
                  <motion.path d="M60 30 L40 50 L20 90 L45 100 L55 80 L55 180 L145 180 L145 80 L155 100 L180 90 L160 50 L140 30 Q100 50 60 30Z" fill="none" stroke="currentColor" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2 }} />
                  {[["M55 70 L145 70", 0.8], ["M100 35 L100 180", 1.1], ["M140 30 L180 90", 1.4]].map(([d, dl]) => (
                    <motion.path key={d as string} d={d as string} stroke="var(--primary)" strokeWidth="2" strokeDasharray="4 3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: dl as number }} />
                  ))}
                </svg>
                <table className="w-full text-sm">
                  <thead><tr className="text-left text-muted-foreground"><th className="py-2">Size</th><th>Chest</th><th>Length</th><th>Sleeve</th></tr></thead>
                  <tbody>{guideSizes.map((s, i) => <motion.tr key={s} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.06 }} className={cn("border-t", s === size && "font-bold text-primary")}><td className="py-2">{s}</td><td>{36 + i * 2}"</td><td>{26 + i}"</td><td>{23 + i * 0.5}"</td></motion.tr>)}</tbody>
                </table>
              </div>
            )}
            {tab === 1 && <Reviews product={p} reviews={p.reviewList} />}
            {tab === 2 && (
              <div className="space-y-3">
                <Accordion q="Is this true to size?">Yes — most customers find it fits true to size. Size up for a relaxed fit.</Accordion>
                <Accordion q="Is it machine washable?">{p.specs.find(([name]) => name === "Care")?.[1] ?? "Follow the care label inside the garment."}</Accordion>
                <Accordion q="Can I return it?">Yes, unworn items can be returned within {checkout.returnDays} days of delivery.</Accordion>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </section>

      <Reveal className="mt-10 rounded-3xl bg-card p-6 shadow-soft">
        <h2 className="text-xl font-bold">Frequently bought together</h2>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          {[p, ...bundle].map((b, i) => (
            <div key={b.id} className="flex items-center gap-4">
              {i > 0 && <span className="text-2xl text-muted-foreground">+</span>}
              <button disabled={i === 0} onClick={() => setBsel((s) => (s.includes(b.id) ? s.filter((x) => x !== b.id) : [...s, b.id]))} className={cn("relative w-28 overflow-hidden rounded-2xl transition-opacity", i > 0 && !bsel.includes(b.id) && "opacity-40")}>
                <img src={b.images[0]} alt="" className="aspect-[3/4] w-full object-cover" />
                <span className="block py-1 text-xs font-semibold">{inr(i === 0 ? price : b.price)}</span>
              </button>
            </div>
          ))}
          <div className="ml-auto text-right">
            <p className="text-sm text-muted-foreground">Bundle total</p>
            <p className="text-3xl font-extrabold"><Counter value={btotal} format={inr} /></p>
            <Btn className="mt-2" disabled={stock <= 0} onClick={() => { add({ id: p.id, size, color }); bundle.filter((b) => bsel.includes(b.id)).forEach((b) => add(defaultPick(b))); }}>Add bundle</Btn>
          </div>
        </div>
      </Reveal>

      <AnimatePresence>
        {fly && (
          <motion.img src={p.images[0]} className="pointer-events-none fixed z-[60] h-24 w-20 rounded-xl object-cover shadow-lift" initial={{ left: fly.x, top: fly.y, scale: 1, opacity: 1 }} animate={{ left: [fly.x, (fly.x + fly.tx) / 2, fly.tx], top: [fly.y, Math.min(fly.y, fly.ty) - 120, fly.ty], scale: [1, 0.8, 0.2], opacity: [1, 1, 0.4] }} transition={{ duration: 0.75, ease: "easeInOut" }} exit={{ opacity: 0 }} />
        )}
      </AnimatePresence>
    </div>
  );
}
