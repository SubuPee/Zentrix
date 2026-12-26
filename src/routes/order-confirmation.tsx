import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Confetti } from "@/components/motion";
import { OrderItems, OrderTotals } from "@/components/OrderParts";
import { Btn } from "@/components/ui-bits";
import { messageOf } from "@/lib/api";
import { findOrder, lastOrder, type Order } from "@/lib/orders";

export const Route = createFileRoute("/order-confirmation")({
  head: () => ({ meta: [{ title: "Thank you for your order — Zentrix" }] }),
  component: OrderConfirmation,
});

function OrderConfirmation() {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    const last = lastOrder();
    if (!last) return setLoading(false);
    setEmail(last.email);
    findOrder(last.number, last.email)
      .then(setOrder, (cause: unknown) => setError(messageOf(cause)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="px-5 pt-20 text-center text-muted-foreground">Loading your order…</p>;
  }
  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-5 pt-16 text-center">
        <h1 className="text-2xl font-bold">
          {error ? "We couldn't load this order" : "No recent order found"}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {error || "Look up an order with its number and the email you used."}
        </p>
        <Link to="/tracking">
          <Btn className="mt-6">Go to order tracking</Btn>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-5 pt-10">
      <div className="relative overflow-hidden rounded-[2rem] bg-card p-8 text-center shadow-soft md:p-14">
        <Confetti fire={1} />
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 16 }}
          className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-success text-4xl text-white"
        >
          ✓
        </motion.div>
        <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-success">
          Order placed
        </p>
        <h1 className="mt-2 text-4xl font-extrabold">Thank you!</h1>
        <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
          Your order number is <strong className="text-foreground">{order.number}</strong>. To track
          it, use this number with {email}.
          {order.paymentMethod !== "cod" && " This was a test payment, so nothing was charged."}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/tracking">
            <Btn>Track order</Btn>
          </Link>
          <Link to="/shop">
            <Btn variant="outline">Continue shopping</Btn>
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[1fr_300px]">
        <section className="rounded-3xl bg-card p-6 shadow-soft">
          <h2 className="text-lg font-bold">Items in your order</h2>
          <OrderItems order={order} />
        </section>
        <aside className="h-fit rounded-3xl bg-card p-6 shadow-soft">
          <h2 className="text-lg font-bold">Order summary</h2>
          <OrderTotals order={order} />
        </aside>
      </div>
    </div>
  );
}
