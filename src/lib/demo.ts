/* Server only. Built-in demo shop, used on Vercel while no backend is connected: it answers the shop's calls from
   demo-data.json (a copy of the backend's public catalogue). Setting BLOOM_API_URL switches it off. */
import saved from "./demo-data.json";

export const DEMO = !process.env["BLOOM_API_URL"] && !!process.env["VERCEL"];
const NOT_YET = "This is a demo shop, so orders, accounts and messages aren't available yet.";

type Method = {
  id: number;
  name: string;
  minDays: number;
  maxDays: number;
  rate: number;
  freeAbove: number | null;
  codAllowed: boolean;
};
type Coupon = {
  code: string;
  min: number;
  type: string;
  value: number;
  max?: number;
  categories: string[];
};
type Shop = {
  products: {
    id: number;
    name: string;
    price: number;
    catSlugs: string[];
    variants: {
      id: number;
      color: string | null;
      size: string | null;
      price: number;
      stock: number;
    }[];
  }[];
  zones: { methods: Method[] }[];
  coupons: Coupon[];
  checkout: {
    codEnabled: boolean;
    codMaxOrder: number;
    codFee: number;
    freeShippingAbove: number;
    standardFee: number;
    freeShippingAfterDiscount: boolean;
  };
};
type Bag = {
  items: { productId: number; variantId?: number; color?: string; size?: string; qty: number }[];
  payment?: string;
  coupon?: string;
  delivery?: number;
};
type Answer = { status: number; data: unknown };
const answers = saved as unknown as Record<string, unknown>;
const shop = answers["/bootstrap"] as Shop;
const no = (error: string, status = 400): Answer => ({ status, data: { error } });

/* The same sums as the backend's /quote. */
function quote({ items, payment, coupon: code, delivery }: Bag): Answer {
  const { checkout } = shop;
  const lines = [];
  for (const i of items) {
    const p = shop.products.find((x) => x.id === i.productId);
    const v =
      p &&
      (p.variants.find((x) => x.id === i.variantId) ??
        p.variants.find(
          (x) => (!i.color || x.color === i.color) && (!i.size || x.size === i.size),
        ) ??
        p.variants[0]);
    if (!p || !v)
      return no("An item in your bag is no longer available. Remove it and try again.", 409);
    if (v.stock < i.qty)
      return no(
        v.stock
          ? `Only ${v.stock} left of ${p.name}. Lower the quantity and try again.`
          : `${p.name} just sold out. Remove it and try again.`,
        409,
      );
    lines.push({ sum: v.price * i.qty, cats: p.catSlugs });
  }
  const subtotal = lines.reduce((a, l) => a + l.sum, 0);
  let discount = 0,
    freeShip = false,
    couponCode: string | null = null;
  if (code) {
    const c = shop.coupons.find((x) => x.code === code.toUpperCase());
    if (!c)
      return no(`Coupon ${code.toUpperCase()} isn't valid any more. Remove it and try again.`);
    const only = c.categories;
    const eligible = lines
      .filter((l) => !only.length || l.cats.some((s) => only.includes(s)))
      .reduce((a, l) => a + l.sum, 0);
    if (only.length && !eligible)
      return no(`Coupon ${c.code} doesn't apply to anything in your bag.`);
    if (eligible < c.min)
      return no(
        `Coupon ${c.code} needs ${only.length ? "eligible items worth" : "an order of"} at least ₹${c.min}.`,
      );
    if (c.type === "pct")
      discount = Math.min(c.max ?? Infinity, Math.round((eligible * c.value) / 100));
    if (c.type === "flat") discount = Math.min(c.value, eligible);
    freeShip = c.type === "ship";
    couponCode = c.code;
  }
  const counts = checkout.freeShippingAfterDiscount ? subtotal - discount : subtotal;
  const feeOf = (m: Method) =>
    freeShip || (m.freeAbove !== null && counts >= m.freeAbove) ? 0 : m.rate;
  const all = shop.zones[0]?.methods ?? [];
  const chosen = all.find((m) => m.id === delivery);
  if (delivery !== undefined && !chosen)
    return no("That delivery option isn't available for this address. Choose another one.");
  if (payment === "cod") {
    if (chosen && !chosen.codAllowed)
      return no(`Cash on delivery isn't available with ${chosen.name} delivery.`);
    if (!checkout.codEnabled) return no("Cash on delivery isn't available right now.");
    if (subtotal > checkout.codMaxOrder)
      return no(`Cash on delivery is available for orders up to ₹${checkout.codMaxOrder}.`);
  }
  const shippingFee = chosen
    ? feeOf(chosen)
    : freeShip || counts >= checkout.freeShippingAbove
      ? 0
      : checkout.standardFee;
  const codFee = payment === "cod" ? checkout.codFee : 0;
  const methods = all.map((m) => ({
    id: m.id,
    name: m.name,
    minDays: m.minDays,
    maxDays: m.maxDays,
    codAllowed: m.codAllowed,
    fee: feeOf(m),
  }));
  return {
    status: 200,
    data: {
      subtotal,
      discount,
      autoDiscount: { amount: 0 },
      shippingFee,
      codFee,
      total: subtotal - discount + shippingFee + codFee,
      couponCode,
      methods,
    },
  };
}

/* `path` is what follows /api/store, for example "/bootstrap". */
export function demoAnswer(path: string, method = "GET", body?: unknown): Answer {
  if (method === "GET") {
    if (Object.hasOwn(answers, path)) return { status: 200, data: answers[path] };
    if (path === "/account/me") return { status: 200, data: { user: null } };
    if (/^\/products\/\d+\/(reviews|questions)$/.test(path)) return { status: 200, data: [] };
    return no("Not found", 404);
  }
  if (path === "/quote" && Array.isArray((body as Bag | null)?.items)) return quote(body as Bag);
  return no(NOT_YET, 403);
}
