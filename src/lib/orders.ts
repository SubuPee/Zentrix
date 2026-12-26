import { useEffect, useState } from "react";
import { call, messageOf } from "./api";
import type { CartLine } from "./cart";

/* ---------- prices: always worked out by the backend ---------- */
export type Payment = "card" | "upi" | "net" | "wallet" | "cod";
export type DeliveryMethod = {
  id: number;
  name: string;
  minDays: number;
  maxDays: number;
  codAllowed: boolean;
  fee: number;
};
export type Quote = {
  subtotal: number;
  discount: number;
  shippingFee: number;
  codFee: number;
  total: number;
  couponCode: string | null;
  methods: DeliveryMethod[];
};
export type QuoteInput = {
  items: { productId: number; variantId: number; qty: number }[];
  payment: Payment;
  coupon?: string;
  delivery?: number;
  address?: { state?: string; pin?: string };
  email?: string;
};
export const quoteItems = (lines: (CartLine & { product: { pid: number }; variantId: number })[]) =>
  lines.map((l) => ({ productId: l.product.pid, variantId: l.variantId, qty: l.qty }));
export const getQuote = (input: QuoteInput) => call<Quote>("/quote", { address: {}, ...input });
export const days = (m: { minDays: number; maxDays: number }) =>
  m.maxDays === 0
    ? "Today"
    : m.minDays === m.maxDays
      ? `${m.maxDays} business ${m.maxDays === 1 ? "day" : "days"}`
      : `${m.minDays}–${m.maxDays} business days`;

/* Re-prices whenever the bag, coupon, address or delivery choice changes. */
export function useQuote(input: QuoteInput) {
  const key = input.items.length ? JSON.stringify(input) : "";
  const [state, setState] = useState<{ key: string; quote: Quote | null; error: string }>({
    key: "",
    quote: null,
    error: "",
  });
  useEffect(() => {
    if (!key) return setState({ key: "", quote: null, error: "" });
    let live = true;
    const timer = setTimeout(() => {
      getQuote(JSON.parse(key) as QuoteInput).then(
        (quote) => live && setState({ key, quote, error: "" }),
        (error: unknown) => live && setState((s) => ({ key, quote: s.quote, error: messageOf(error) })),
      );
    }, 250);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [key]);
  return { quote: state.quote, error: state.key === key ? state.error : "", loading: state.key !== key };
}

/* ---------- placed orders ---------- */
export type Order = {
  number: string;
  status: string;
  placedAt: number;
  cancelReason: string | null;
  subtotal: number;
  discount: number;
  shippingFee: number;
  codFee: number;
  total: number;
  paymentMethod: string;
  deliveryOption: string;
  items: {
    name: string;
    options: string | null;
    image: string | null;
    price: number;
    qty: number;
    returned: number;
  }[];
  events: { status: string; at: number; note: string | null }[];
  returns: { number: string; type: string; status: string; amount: number; at: number; note: string | null }[];
  refunds: { number: string; amount: number; status: string }[];
  shipment: { awb: string; courier?: string; status: string; trackingUrl?: string } | null;
};
export const findOrder = (number: string, email: string) =>
  call<Order>(`/orders/${encodeURIComponent(number.trim().toUpperCase())}/lookup`, { email });

/* The browser remembers only the number and email of its last order; the order itself is always read from the backend. */
const LAST = "zx-last-placed";
export function rememberOrder(order: { number: string; email: string }) {
  try {
    localStorage.setItem(LAST, JSON.stringify(order));
  } catch {
    /* storage is off: the order can still be found by number and email */
  }
}
export function lastOrder(): { number: string; email: string } | null {
  try {
    return JSON.parse(localStorage.getItem(LAST) || "null");
  } catch {
    return null;
  }
}

const CLOSED: Record<string, string> = {
  cancelled: "Cancelled",
  failed: "Payment failed",
  returned: "Returned",
};
/* The four steps shoppers see, from the backend's detailed statuses. */
const STEPS: [title: string, statuses: string[]][] = [
  ["Order placed", ["placed", "payment_verified", "confirmed"]],
  ["Packing", ["inventory_reserved", "picking", "packing", "ready_to_ship"]],
  ["Shipped", ["shipped", "in_transit", "out_for_delivery"]],
  ["Delivered", ["delivered", "payment_reconciled", "returned"]],
];
export function progress(order: Pick<Order, "status" | "events">) {
  const at = STEPS.findIndex(([, statuses]) => statuses.includes(order.status));
  const label =
    CLOSED[order.status] ??
    (order.status === "out_for_delivery" ? "Out for delivery" : (STEPS[at]?.[0] ?? "Processing"));
  const steps = STEPS.map(([title, statuses], index) => {
    const event = order.events.find((e) => statuses.includes(e.status));
    return { title, done: at >= 0 ? index <= at : !!event, at: event?.at ?? null };
  });
  return { label, steps, closed: order.status in CLOSED };
}
export const canCancel = (status: string) =>
  [...STEPS[0]![1], ...STEPS[1]![1]].includes(status);
export const canReturn = (order: Order) =>
  ["delivered", "payment_reconciled"].includes(order.status) &&
  order.items.some((i) => i.qty > i.returned) &&
  order.returns.every((r) => ["rejected", "closed"].includes(r.status));

/* ---------- coupon: kept for this visit, checked by the backend before it's accepted ---------- */
const COUPON = "zx-coupon";
export function useCoupon(input: QuoteInput) {
  const [coupon, setCoupon] = useState("");
  const [couponError, setError] = useState("");
  useEffect(() => {
    const saved = sessionStorage.getItem(COUPON) ?? "";
    if (saved.length > 1) setCoupon(saved);
  }, []);
  const save = (code: string) => {
    setCoupon(code);
    if (code) sessionStorage.setItem(COUPON, code);
    else sessionStorage.removeItem(COUPON);
  };
  const apply = async (code: string) => {
    setError("");
    if (!code.trim()) return false;
    try {
      const quote = await getQuote({ ...input, coupon: code.trim() });
      save(quote.couponCode ?? "");
      return true;
    } catch (error) {
      setError(messageOf(error));
      return false;
    }
  };
  /* used when a coupon stops being valid, for example after items are removed */
  const drop = (reason = "") => {
    save("");
    setError(reason);
  };
  return { coupon, couponError, apply, drop };
}
