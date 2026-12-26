import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useState, type FormEvent } from "react";
import { OrderItems, OrderTotals } from "@/components/OrderParts";
import { Btn } from "@/components/ui-bits";
import { call, messageOf } from "@/lib/api";
import { canCancel, canReturn, findOrder, lastOrder, progress, type Order } from "@/lib/orders";
import { inr } from "@/lib/products";

export const Route = createFileRoute("/tracking")({
  head: () => ({ meta: [{ title: "Track your order — Zentrix" }] }),
  component: Tracking,
});

const input =
  "h-12 min-w-0 flex-1 rounded-xl border bg-card px-4 text-sm outline-none focus:border-primary";
const date = (at: number) =>
  new Date(at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const words = (status: string) => status.replace(/_/g, " ");

function Tracking() {
  const [number, setNumber] = useState("");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [foundWith, setFoundWith] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const find = async (orderNumber: string, withEmail: string) => {
    setBusy(true);
    setError("");
    try {
      setOrder(await findOrder(orderNumber, withEmail));
      setFoundWith(withEmail);
    } catch (cause) {
      setOrder(null);
      const message = messageOf(cause);
      setError(
        message === "Order not found"
          ? "No order matches that number and email. Check both and try again."
          : message,
      );
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    const last = lastOrder();
    if (!last) return;
    setNumber(last.number);
    setEmail(last.email);
    void find(last.number, last.email);
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!number.trim() || !email.trim()) {
      setError("Enter your order number and the email you ordered with.");
      return;
    }
    void find(number, email.trim());
  };

  return (
    <div className="mx-auto max-w-5xl px-5 pt-6">
      <p className="text-sm text-muted-foreground">Home / Order tracking</p>
      <h1 className="mt-2 text-4xl font-extrabold">Track your order</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Enter your order number and the email you ordered with.
      </p>

      <form className="mt-7 flex max-w-3xl flex-col gap-2 sm:flex-row" onSubmit={submit}>
        <input
          aria-label="Order number"
          value={number}
          onChange={(event) => setNumber(event.target.value)}
          placeholder="Order number, e.g. ZX10001"
          className={input}
        />
        <input
          aria-label="Email address"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Email address"
          className={input}
        />
        <Btn type="submit" disabled={busy}>
          {busy ? "Looking…" : "Find order"}
        </Btn>
      </form>
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}
      {order && <OrderStatus order={order} email={foundWith} onChange={setOrder} />}
      {!order && !error && !busy && (
        <div className="mt-8 rounded-3xl bg-card p-8 text-center shadow-soft">
          <p className="font-semibold">Haven't ordered yet?</p>
          <Link to="/shop">
            <Btn className="mt-5">Explore the collection</Btn>
          </Link>
        </div>
      )}
    </div>
  );
}

type StatusProps = { order: Order; email: string; onChange: (order: Order) => void };

function OrderStatus({ order, email, onChange }: StatusProps) {
  const { label, steps, closed } = progress(order);
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-7 grid gap-6 lg:grid-cols-[1fr_320px]"
    >
      <section className="rounded-3xl bg-card p-6 shadow-soft">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">Order number</p>
            <h2 className="text-xl font-extrabold">{order.number}</h2>
            <p className="mt-1 text-sm text-muted-foreground">Placed {date(order.placedAt)}</p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${closed ? "bg-destructive/10 text-destructive" : "bg-accent text-accent-foreground"}`}
          >
            {label}
          </span>
        </div>
        <div className="mt-8 space-y-0">
          {steps.map(({ title, done, at }, index) => (
            <div key={title} className="relative flex gap-4 pb-7 last:pb-0">
              {index < steps.length - 1 && (
                <span
                  className={`absolute left-[15px] top-8 h-full w-px ${done ? "bg-success/40" : "bg-border"}`}
                />
              )}
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs ${done ? "bg-success text-white" : "bg-muted text-muted-foreground"}`}
              >
                {done ? "✓" : index + 1}
              </motion.span>
              <div>
                <p className="text-sm font-bold">{title}</p>
                {at && <p className="mt-1 text-xs text-muted-foreground">{date(at)}</p>}
              </div>
            </div>
          ))}
        </div>
        {order.shipment && !closed && (
          <p className="mt-6 rounded-xl bg-secondary/70 p-3 text-xs text-muted-foreground">
            {order.shipment.courier ?? "Courier"} · tracking number{" "}
            <strong className="text-foreground">{order.shipment.awb}</strong>
          </p>
        )}
        {order.returns.map((item) => (
          <p key={item.number} className="mt-3 rounded-xl bg-secondary/70 p-3 text-sm">
            <span className="capitalize">{item.type}</span> {item.number} ·{" "}
            <strong>{words(item.status)}</strong>
            {item.note ? ` · ${item.note}` : ""}
          </p>
        ))}
        {order.refunds.map((item) => (
          <p key={item.number} className="mt-3 rounded-xl bg-secondary/70 p-3 text-sm">
            Refund of {inr(item.amount)} · <strong>{words(item.status)}</strong>
          </p>
        ))}
        {canCancel(order.status) && (
          <OrderAction
            title="Cancel order"
            path="cancel"
            {...{ order, email, onChange }}
            reasons={["Changed my mind", "Ordered by mistake", "Delivery takes too long", "Other"]}
          />
        )}
        {canReturn(order) && (
          <OrderAction
            title="Return items"
            path="returns"
            {...{ order, email, onChange }}
            reasons={["Doesn't fit", "Not as described", "Damaged or faulty", "Changed my mind"]}
          />
        )}
      </section>
      <aside className="h-fit rounded-3xl bg-card p-6 shadow-soft">
        <h2 className="text-lg font-bold">Order items</h2>
        <OrderItems order={order} />
        <OrderTotals order={order} />
      </aside>
    </motion.div>
  );
}

function OrderAction({
  title,
  path,
  reasons,
  order,
  email,
  onChange,
}: StatusProps & { title: string; path: "cancel" | "returns"; reasons: string[] }) {
  const returnable = order.items.flatMap((item, line) => (item.qty > item.returned ? [line] : []));
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [lines, setLines] = useState<number[]>(returnable);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const send = async () => {
    if (!reason) return setError("Choose a reason.");
    if (path === "returns" && !lines.length) return setError("Choose at least one item.");
    setBusy(true);
    setError("");
    try {
      const body =
        path === "cancel" ? { email, reason } : { email, reason, type: "return", lines };
      onChange(await call<Order>(`/orders/${order.number}/${path}`, body));
      setOpen(false);
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <Btn variant="outline" className="mt-6" onClick={() => setOpen(true)}>
        {title}
      </Btn>
    );
  }
  return (
    <div className="mt-6 rounded-2xl border p-4">
      <p className="text-sm font-bold">{title}</p>
      {path === "returns" && (
        <div className="mt-3 space-y-2">
          {returnable.map((line) => (
            <label key={line} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="accent-primary"
                checked={lines.includes(line)}
                onChange={() =>
                  setLines((current) =>
                    current.includes(line)
                      ? current.filter((other) => other !== line)
                      : [...current, line],
                  )
                }
              />
              {order.items[line]?.name}
              <span className="text-muted-foreground">{order.items[line]?.options}</span>
            </label>
          ))}
        </div>
      )}
      <select
        aria-label="Reason"
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        className="mt-3 h-11 w-full rounded-xl border bg-background px-3 text-sm outline-none focus:border-primary"
      >
        <option value="">Choose a reason</option>
        {reasons.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="mt-4 flex gap-2">
        <Btn disabled={busy} onClick={() => void send()}>
          {busy ? "Sending…" : title}
        </Btn>
        <Btn variant="outline" disabled={busy} onClick={() => setOpen(false)}>
          Not now
        </Btn>
      </div>
    </div>
  );
}
