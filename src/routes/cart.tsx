import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { inr } from "@/lib/products";
import { quoteItems, useCoupon, useQuote } from "@/lib/orders";
import { Btn } from "@/components/ui-bits";
import { Confetti, Counter, Rolling } from "@/components/motion";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your bag — Zentrix" },
      { name: "description", content: "Review the items in your bag and apply coupons." },
      { property: "og:title", content: "Your bag — Zentrix" },
      { property: "og:description", content: "Review the items in your bag." },
    ],
  }),
  component: Cart,
});

function Cart() {
  const { lines, setQty, remove, saveForLater, subtotal, wishlist } = useCart();
  const [code, setCode] = useState("");
  const base = { items: quoteItems(lines), payment: "card" as const };
  const { coupon, couponError, apply, drop } = useCoupon(base);
  const { quote, error, loading } = useQuote({ ...base, ...(coupon ? { coupon } : {}) });
  const discount = quote?.discount ?? 0;
  const [fire, setFire] = useState(0);
  const nav = useNavigate();
  useEffect(() => {
    if (error && coupon) drop(error); // the bag changed and the coupon no longer fits
  }, [error, coupon]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="mx-auto max-w-7xl px-5 pt-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Home / Cart</p>
          <h1 className="mt-2 text-4xl font-extrabold">My shopping cart <span className="text-lg font-medium text-muted-foreground">({lines.length} items)</span></h1>
        </div>
        <Link to="/saved" className="text-sm font-semibold text-primary">Saved for later ({wishlist.length})</Link>
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-3">
          {!lines.length && <div className="rounded-3xl bg-card p-10 text-center shadow-soft"><p className="text-muted-foreground">Your bag is empty.</p><Link to="/shop"><Btn className="mt-4">Start shopping</Btn></Link></div>}
          <AnimatePresence>
            {lines.map((l, i) => (
              <motion.div key={l.id + l.size + l.color} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.07 } }} exit={{ opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0, marginTop: 0 }} className="flex gap-4 overflow-hidden rounded-3xl bg-card p-4 shadow-soft">
                <img src={l.product.images[0]} alt="" className="h-32 w-24 rounded-2xl object-cover" />
                <div className="flex-1">
                  <p className="text-xs font-semibold uppercase text-muted-foreground">{l.product.brand}</p>
                  <p className="font-semibold">{l.product.name}</p>
                  <p className="text-sm text-muted-foreground">{l.color} · Size {l.size}</p>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex items-center gap-3 rounded-full border px-2 py-1">
                      <button onClick={() => setQty(i, l.qty - 1)} className="h-6 w-6">−</button>
                      <Rolling value={l.qty} />
                      <button onClick={() => setQty(i, l.qty + 1)} className="h-6 w-6">+</button>
                    </div>
                    <button onClick={() => saveForLater(i)} className="text-sm text-muted-foreground hover:text-primary">Move to saved</button>
                    <button onClick={() => remove(i)} className="text-sm text-muted-foreground hover:text-destructive">Remove</button>
                  </div>
                </div>
                <p className="font-bold">{inr(l.price * l.qty)}</p>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <aside className="relative h-fit rounded-3xl bg-card p-6 shadow-soft lg:sticky lg:top-24">
          <Confetti fire={fire} />
          <h2 className="text-lg font-bold">Order summary</h2>
          <div className="mt-4 flex gap-2">
            <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Coupon code" className="h-11 flex-1 rounded-xl border bg-background px-3 text-sm outline-none focus:border-primary" />
              <button disabled={!lines.length} onClick={() => void apply(code).then((ok) => ok && setFire((f) => f + 1))} className="rounded-xl bg-ink px-4 text-sm font-semibold text-ink-foreground">Apply</button>
            </div>
            {couponError && <p role="alert" className="mt-2 text-xs text-destructive">{couponError}</p>}
          <AnimatePresence>
            {coupon && <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} className="mt-3 rounded-xl bg-success/15 px-3 py-2 text-sm font-semibold text-success">🎉 {coupon} applied <button onClick={() => drop()} className="float-right underline">Remove</button></motion.div>}
          </AnimatePresence>
          <dl className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd><Counter value={subtotal} format={inr} /></dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Discount</dt><dd className="text-success">-<Counter value={discount} format={inr} /></dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Shipping</dt><dd>{!quote ? "—" : quote.shippingFee ? inr(quote.shippingFee) : "Free"}</dd></div>
            <div className="flex justify-between border-t pt-3 text-lg font-extrabold"><dt>Total</dt><dd><Counter value={quote?.total ?? subtotal} format={inr} /></dd></div>
          </dl>
          {error && !coupon && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
          <Btn disabled={!lines.length || loading || !!error} className="mt-5 w-full" onClick={() => nav({ to: "/checkout" })}>Checkout →</Btn>
        </aside>
      </div>
    </div>
  );
}
