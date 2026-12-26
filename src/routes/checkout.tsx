import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Btn, Field } from "@/components/ui-bits";
import { useCart } from "@/lib/cart";
import { call, messageOf } from "@/lib/api";
import { useCatalog } from "@/lib/catalog";
import { inr } from "@/lib/products";
import {
  days,
  quoteItems,
  rememberOrder,
  useCoupon,
  useQuote,
  type Order,
  type Payment,
} from "@/lib/orders";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Secure checkout — Zentrix" }] }),
  component: Checkout,
});

type Step = 0 | 1 | 2 | 3;
type CheckoutDetails = {
  name: string;
  email: string;
  phone: string;
  address: string;
  apartment: string;
  city: string;
  state: string;
  pincode: string;
};

const initialDetails: CheckoutDetails = {
  name: "",
  email: "",
  phone: "",
  address: "",
  apartment: "",
  city: "",
  state: "",
  pincode: "",
};
const steps = ["Information", "Shipping", "Payment", "Review"];
const paymentOptions: { id: Payment; title: string; detail: string }[] = [
  { id: "card", title: "Credit / debit card", detail: "Test payment — no card details needed" },
  { id: "upi", title: "UPI", detail: "Google Pay, PhonePe, Paytm" },
  { id: "net", title: "Net banking", detail: "All major banks" },
  { id: "wallet", title: "Wallet", detail: "Paytm, Amazon Pay and more" },
  { id: "cod", title: "Cash on delivery", detail: "Pay when your order arrives" },
];

function Checkout() {
  const { lines, subtotal, clear } = useCart();
  const { checkout } = useCatalog();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(0);
  const [details, setDetails] = useState(initialDetails);
  const [payment, setPayment] = useState<Payment>("card");
  const [delivery, setDelivery] = useState<number>();
  const [code, setCode] = useState("");
  const [newsletter, setNewsletter] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email);
  // Prices, delivery options and limits all come from the backend. The email matters for one-per-customer coupons.
  const base = {
    items: quoteItems(lines),
    payment,
    address: {
      state: details.state.trim(),
      ...(details.pincode.length === 6 ? { pin: details.pincode } : {}),
    },
    ...(delivery ? { delivery } : {}),
    ...(emailOk && step > 0 ? { email: details.email } : {}),
  };
  const { coupon, couponError, apply, drop } = useCoupon(base);
  const { quote, error: quoteError, loading } = useQuote({ ...base, ...(coupon ? { coupon } : {}) });
  const methods = quote?.methods ?? [];
  const chosen = methods.find((method) => method.id === delivery);
  const discount = quote?.discount ?? 0;
  const codPossible =
    checkout.codEnabled && subtotal <= checkout.codMaxOrder && (chosen?.codAllowed ?? true);

  // Start with the first delivery option, and again if a new address doesn't have the chosen one.
  useEffect(() => {
    if (methods[0] && !chosen) setDelivery(methods[0].id);
  }, [methods, chosen]);
  useEffect(() => {
    if (!quoteError) return;
    if (delivery && quoteError.startsWith("That delivery option")) setDelivery(undefined);
    else if (coupon && /coupon/i.test(quoteError)) drop(quoteError);
  }, [quoteError]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (payment === "cod" && !codPossible) setPayment("card");
  }, [payment, codPossible]);

  const update = (field: keyof CheckoutDetails) => (value: string) => {
    setDetails((current) => ({ ...current, [field]: value }));
    setError("");
  };

  const continueStep = () => {
    setError("");
    if (step === 0) {
      if (
        !details.name.trim() ||
        !emailOk ||
        !/^\d{10}$/.test(details.phone.replace(/\D/g, ""))
      ) {
        setError("Add your name, a valid email address, and a 10-digit phone number to continue.");
        return;
      }
    }
    if (
      step === 1 &&
      (!details.address.trim() ||
        !details.city.trim() ||
        !details.state.trim() ||
        !/^\d{6}$/.test(details.pincode))
    ) {
      setError("Complete your address, city, state, and 6-digit PIN code to continue.");
      return;
    }
    if (step === 1 && !chosen) {
      setError(quoteError || "We don't deliver to this address yet.");
      return;
    }
    if (step < 3) setStep((current) => (current + 1) as Step);
  };

  const placeOrder = async () => {
    if (!lines.length || saving || !delivery) return;
    setSaving(true);
    setError("");
    const email = details.email.trim().toLowerCase();
    try {
      const order = await call<Order>("/orders", {
        items: base.items,
        delivery,
        payment,
        coupon: coupon || null,
        customer: { name: details.name, email, phone: details.phone },
        address: {
          name: details.name,
          phone: details.phone,
          line: [details.apartment, details.address].filter((part) => part.trim()).join(", "),
          city: details.city,
          state: details.state,
          pin: details.pincode,
        },
      });
      rememberOrder({ number: order.number, email });
      if (newsletter) await call("/subscribe", { email, source: "checkout" }).catch(() => {});
      drop();
      await navigate({ to: "/order-confirmation" });
      clear();
    } catch (cause) {
      setError(messageOf(cause));
      setSaving(false);
    }
  };

  if (!lines.length) {
    return (
      <div className="mx-auto max-w-2xl px-5 pt-16 text-center">
        <h1 className="text-3xl font-extrabold">Your bag is empty</h1>
        <p className="mt-2 text-muted-foreground">
          Add something you love before heading to checkout.
        </p>
        <Link to="/shop">
          <Btn className="mt-6">Browse the collection</Btn>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pt-6">
      <p className="text-sm text-muted-foreground">Home / Cart / Checkout</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-4xl font-extrabold">Secure checkout</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            A few details and your new favorites are on their way.
          </p>
        </div>
        <Link to="/cart" className="text-sm font-semibold text-primary">
          ← Back to bag
        </Link>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-3xl bg-card p-5 shadow-soft md:p-8">
          <ol className="grid grid-cols-4">
            {steps.map((label, index) => (
              <li key={label} className="relative text-center">
                {index < steps.length - 1 && (
                  <span className="absolute left-1/2 top-4 h-0.5 w-full bg-border" />
                )}
                <motion.span
                  animate={{ scale: step === index ? 1.08 : 1 }}
                  className={`relative mx-auto grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${index <= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
                >
                  {index < step ? "✓" : index + 1}
                </motion.span>
                <span
                  className={`mt-2 block text-[11px] font-semibold sm:text-xs ${index === step ? "text-primary" : "text-muted-foreground"}`}
                >
                  {label}
                </span>
              </li>
            ))}
          </ol>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28 }}
              className="mt-8"
            >
              {step === 0 && (
                <div>
                  <h2 className="text-xl font-bold">Contact information</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Checking out as a guest. You'll use this email to track your order.
                  </p>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <Field label="Full name" value={details.name} onChange={update("name")} />
                    <Field
                      label="Email address"
                      type="email"
                      value={details.email}
                      onChange={update("email")}
                    />
                    <Field
                      label="Phone number"
                      type="tel"
                      value={details.phone}
                      onChange={update("phone")}
                    />
                  </div>
                  <label className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                    <input
                      type="checkbox"
                      className="accent-primary"
                      checked={newsletter}
                      onChange={(event) => setNewsletter(event.target.checked)}
                    />{" "}
                    Keep me updated on new arrivals and offers
                  </label>
                </div>
              )}
              {step === 1 && (
                <div>
                  <h2 className="text-xl font-bold">Shipping address</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    We currently ship within India.
                  </p>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Field label="Address" value={details.address} onChange={update("address")} />
                    </div>
                    <div className="sm:col-span-2">
                      <Field
                        label="Apartment, suite, etc. (optional)"
                        value={details.apartment}
                        onChange={update("apartment")}
                      />
                    </div>
                    <Field label="City" value={details.city} onChange={update("city")} />
                    <Field label="State" value={details.state} onChange={update("state")} />
                    <Field
                      label="PIN code"
                      value={details.pincode}
                      onChange={(value) => update("pincode")(value.replace(/\D/g, "").slice(0, 6))}
                    />
                  </div>
                  <div className="mt-6 space-y-3">
                    <p className="text-sm font-bold">Delivery method</p>
                    {methods.map((method) => (
                      <label
                        key={method.id}
                        className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition-colors ${delivery === method.id ? "border-primary bg-accent/40" : "hover:bg-muted/50"}`}
                      >
                        <input
                          type="radio"
                          name="delivery"
                          checked={delivery === method.id}
                          onChange={() => setDelivery(method.id)}
                          className="accent-primary"
                        />
                        <span className="flex-1">
                          <span className="block text-sm font-semibold">{method.name}</span>
                          <span className="text-xs text-muted-foreground">{days(method)}</span>
                        </span>
                        <span className="text-sm font-semibold">
                          {method.fee ? inr(method.fee) : "Free"}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
              {step === 2 && (
                <div>
                  <h2 className="text-xl font-bold">Choose a payment method</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Payments are in test mode: nothing is charged and no payment details are asked for.
                  </p>
                  <div className="mt-5 space-y-3">
                    {paymentOptions.filter((option) => option.id !== "cod" || codPossible).map((option) => (
                      <label
                        key={option.id}
                        className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition-colors ${payment === option.id ? "border-primary bg-accent/40" : "hover:bg-muted/50"}`}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value={option.id}
                          checked={payment === option.id}
                          onChange={() => setPayment(option.id)}
                          className="accent-primary"
                        />
                        <span>
                          <span className="block text-sm font-semibold">{option.title}</span>
                          <span className="text-xs text-muted-foreground">{option.detail}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                  <div className="mt-5 rounded-2xl bg-secondary/70 p-4 text-sm text-muted-foreground">
                    🔒 We never ask for card numbers, UPI PINs or banking passwords.
                  </div>
                </div>
              )}
              {step === 3 && (
                <div>
                  <h2 className="text-xl font-bold">Review your order</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Check your delivery details before placing your order.
                  </p>
                  <div className="mt-5 rounded-2xl bg-muted/60 p-4 text-sm">
                    <div className="flex justify-between gap-3">
                      <strong>{details.name}</strong>
                      <button className="text-primary" onClick={() => setStep(0)}>
                        Edit
                      </button>
                    </div>
                    <p className="mt-1 text-muted-foreground">
                      {details.email} · {details.phone}
                    </p>
                    <p className="mt-1 text-muted-foreground">
                      {details.address}
                      {details.apartment ? `, ${details.apartment}` : ""}, {details.city},{" "}
                      {details.state} {details.pincode}
                    </p>
                    <p className="mt-3 font-semibold">
                      {chosen?.name} · {paymentOptions.find((option) => option.id === payment)?.title}
                    </p>
                  </div>
                  <div className="mt-4 space-y-3">
                    {lines.map((line) => (
                      <div
                        key={`${line.id}-${line.size}-${line.color}`}
                        className="flex items-center gap-3 rounded-2xl bg-muted/60 p-3"
                      >
                        <img
                          src={line.product.images[0]}
                          alt=""
                          className="h-16 w-12 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1 text-sm">
                          <p className="truncate font-semibold">{line.product.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {line.color} · Size {line.size} · Qty {line.qty}
                          </p>
                        </div>
                        <span className="text-sm font-semibold">
                          {inr(line.price * line.qty)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {(error || quoteError) && (
            <p
              role="alert"
              className="mt-5 rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
            >
              {error || quoteError}
            </p>
          )}
          <div className="mt-7 flex flex-wrap justify-between gap-3">
            <Btn
              variant="outline"
              disabled={step === 0 || saving}
              onClick={() => {
                setError("");
                setStep((current) => (current - 1) as Step);
              }}
            >
              Back
            </Btn>
            {step < 3 ? (
              <Btn onClick={continueStep}>Continue to {steps[step + 1]} →</Btn>
            ) : (
              <Btn disabled={saving || loading || !!quoteError} onClick={() => void placeOrder()}>
                {saving ? "Placing order…" : `Place order · ${inr(quote?.total ?? subtotal)}`}
              </Btn>
            )}
          </div>
        </section>

        <aside className="rounded-3xl bg-card p-6 shadow-soft lg:sticky lg:top-24">
          <h2 className="text-lg font-bold">Order summary</h2>
          <div className="mt-4 space-y-3">
            {lines.map((line) => (
              <div key={`${line.id}-${line.size}-${line.color}`} className="flex gap-3 text-sm">
                <img
                  src={line.product.images[0]}
                  alt=""
                  className="h-16 w-12 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{line.product.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {line.color} · {line.size} · Qty {line.qty}
                  </p>
                </div>
                <span className="font-semibold">{inr(line.price * line.qty)}</span>
              </div>
            ))}
          </div>
          <div className="mt-5 flex gap-2">
            <input
              aria-label="Coupon code"
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              placeholder="Coupon code"
              className="h-11 min-w-0 flex-1 rounded-xl border bg-background px-3 text-sm outline-none focus:border-primary"
            />
            <button
              onClick={() => void apply(code)}
              className="rounded-xl bg-ink px-4 text-sm font-semibold text-ink-foreground"
            >
              Apply
            </button>
          </div>
          {couponError && (
            <p role="alert" className="mt-2 text-xs text-destructive">
              {couponError}
            </p>
          )}
          {coupon && (
            <p className="mt-2 text-xs font-semibold text-success">
              {coupon} applied{" "}
              <button onClick={() => drop()} className="float-right underline">
                Remove
              </button>
            </p>
          )}
          <dl className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd>{inr(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Discount</dt>
              <dd className="text-success">-{inr(discount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Shipping</dt>
              <dd>{!quote ? "—" : quote.shippingFee ? inr(quote.shippingFee) : "Free"}</dd>
            </div>
            {!!quote?.codFee && (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Cash on delivery fee</dt>
                <dd>{inr(quote.codFee)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t pt-3 text-base font-extrabold">
              <dt>Total</dt>
              <dd>{inr(quote?.total ?? subtotal)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
