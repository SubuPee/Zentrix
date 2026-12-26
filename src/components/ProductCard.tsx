import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { inr, offPercent, type Product } from "@/lib/products";
import { SPRING } from "./motion";

export function ProductCard({ p }: { p: Product }) {
  const { wishlist, toggleWish } = useCart();
  const liked = wishlist.includes(p.id);
  const [burst, setBurst] = useState(0);
  const off = offPercent(p);
  return (
    <motion.div layout transition={SPRING} whileHover={{ y: -6 }} className="group relative rounded-3xl bg-card p-2.5 shadow-soft transition-shadow duration-300 hover:shadow-lift">
      <Link to="/product/$id" params={{ id: p.id }} className="block">
        <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-muted">
          <motion.img layoutId={`img-${p.id}`} src={p.images[0]} alt={p.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
          <img src={p.images[1] ?? p.images[0]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          {off > 0 && <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold text-primary-foreground">-{off}%</span>}
        </div>
        <div className="px-1.5 pb-1.5 pt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{p.brand}</p>
          <p className="truncate text-sm font-semibold">{p.name}</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-bold">{inr(p.price)}</span>
            {off > 0 && <span className="text-xs text-muted-foreground line-through">{inr(p.mrp)}</span>}
            <span className="ml-auto text-xs text-muted-foreground">{p.stock <= 0 ? "Sold out" : p.reviews ? `★ ${p.rating}` : "New"}</span>
          </div>
        </div>
      </Link>
      <button
        aria-label="Wishlist"
        onClick={() => { toggleWish(p.id); if (!liked) setBurst((b) => b + 1); }}
        className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full bg-card/90 shadow-soft"
      >
        <motion.span key={String(liked)} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 600, damping: 12 }} className={liked ? "text-primary" : "text-foreground"}>
          {liked ? "♥" : "♡"}
        </motion.span>
        <AnimatePresence>
          {burst > 0 && liked && Array.from({ length: 8 }).map((_, i) => (
            <motion.span key={`${burst}-${i}`} className="absolute h-1.5 w-1.5 rounded-full bg-primary" initial={{ x: 0, y: 0, opacity: 1 }} animate={{ x: Math.cos((i / 8) * Math.PI * 2) * 22, y: Math.sin((i / 8) * Math.PI * 2) * 22, opacity: 0 }} transition={{ duration: 0.5 }} />
          ))}
        </AnimatePresence>
      </button>
    </motion.div>
  );
}

export function CardSkeleton() {
  return (
    <div className="rounded-3xl bg-card p-2.5 shadow-soft">
      <div className="shimmer aspect-[3/4] rounded-2xl" />
      <div className="shimmer mt-3 h-3 w-1/3 rounded" />
      <div className="shimmer mt-2 h-4 w-3/4 rounded" />
    </div>
  );
}
