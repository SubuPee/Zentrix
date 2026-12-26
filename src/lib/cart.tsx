import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useCatalog } from "./catalog";
import { variantOf, type Product } from "./products";

export type CartLine = { id: string; size: string; color: string; qty: number };
const MAX_QTY = 20; // the most of one item the backend accepts in an order
type Ctx = {
  lines: (CartLine & { product: Product; variantId: number; price: number; stock: number })[];
  add: (l: Omit<CartLine, "qty">) => void;
  setQty: (i: number, q: number) => void;
  remove: (i: number) => void;
  clear: () => void;
  open: boolean;
  setOpen: (o: boolean) => void;
  bump: number;
  wishlist: string[];
  toggleWish: (id: string) => void;
  saveForLater: (i: number) => void;
  subtotal: number;
};
const CartCtx = createContext<Ctx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { products } = useCatalog();
  const [raw, setRaw] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const [wishlist, setWish] = useState<string[]>([]);

  useEffect(() => {
    try {
      setRaw(JSON.parse(localStorage.getItem("zx-cart") || "[]"));
      setWish(JSON.parse(localStorage.getItem("zx-wishlist") || "[]"));
    } catch (error) {
      console.error("Could not restore the saved shopping bag.", error);
    }
  }, []);
  useEffect(() => {
    localStorage.setItem("zx-cart", JSON.stringify(raw));
  }, [raw]);
  useEffect(() => {
    localStorage.setItem("zx-wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  // Anything the store no longer sells drops out of the bag. Positions must match `raw`, so `kept` maps back to it.
  const kept: number[] = [];
  const lines = raw.flatMap((l, index) => {
    const product = products.find((p) => p.id === l.id);
    const variant = product && variantOf(product, l.color, l.size);
    if (!product || !variant) return [];
    kept.push(index);
    return [{ ...l, product, variantId: variant.id, price: variant.price, stock: variant.stock }];
  });
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);

  return (
    <CartCtx.Provider
      value={{
        lines,
        subtotal,
        open,
        setOpen,
        bump,
        wishlist,
        toggleWish: (id) => setWish((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])),
        saveForLater: (i) => {
          const line = lines[i];
          if (!line) return;
          setWish((saved) => saved.includes(line.id) ? saved : [...saved, line.id]);
          setRaw((current) => {
            return current.filter((_, index) => index !== kept[i]);
          });
        },
        add: (l) => {
          setRaw((r) => {
            const i = r.findIndex((x) => x.id === l.id && x.size === l.size && x.color === l.color);
            if (i >= 0) return r.map((x, j) => (j === i ? { ...x, qty: Math.min(MAX_QTY, x.qty + 1) } : x));
            return [...r, { ...l, qty: 1 }];
          });
          setBump((b) => b + 1);
        },
        setQty: (i, q) => {
          const most = Math.max(1, Math.min(MAX_QTY, lines[i]?.stock ?? MAX_QTY));
          setRaw((r) => r.map((x, j) => (j === kept[i] ? { ...x, qty: Math.min(most, Math.max(1, q)) } : x)));
        },
        remove: (i) => setRaw((r) => r.filter((_, j) => j !== kept[i])),
        clear: () => setRaw([]),
      }}
    >
      {children}
    </CartCtx.Provider>
  );
}

export const useCart = () => {
  const c = useContext(CartCtx);
  if (!c) throw new Error("CartProvider missing");
  return c;
};
