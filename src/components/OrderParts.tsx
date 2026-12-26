import { inr } from "@/lib/products";
import type { Order } from "@/lib/orders";

export function OrderItems({ order }: { order: Order }) {
  return (
    <div className="mt-4 space-y-3">
      {order.items.map((item, index) => (
        <div key={index} className="flex items-center gap-3 border-b pb-3 text-sm last:border-0">
          {item.image && (
            <img src={item.image} alt="" className="h-16 w-12 rounded-xl object-cover" />
          )}
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{item.name}</p>
            <p className="text-xs text-muted-foreground">
              {item.options ? `${item.options} · ` : ""}Qty {item.qty}
            </p>
          </div>
          <p className="font-semibold">{inr(item.price * item.qty)}</p>
        </div>
      ))}
    </div>
  );
}

export function OrderTotals({ order }: { order: Order }) {
  const rows: [string, string][] = [
    ["Subtotal", inr(order.subtotal)],
    ...(order.discount
      ? ([["Discount", `-${inr(order.discount)}`]] as [string, string][])
      : []),
    ["Shipping", order.shippingFee ? inr(order.shippingFee) : "Free"],
    ...(order.codFee
      ? ([["Cash on delivery fee", inr(order.codFee)]] as [string, string][])
      : []),
  ];
  return (
    <dl className="mt-4 space-y-2 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className={label === "Discount" ? "text-success" : ""}>{value}</dd>
        </div>
      ))}
      <div className="flex justify-between border-t pt-3 font-extrabold">
        <dt>Total</dt>
        <dd>{inr(order.total)}</dd>
      </div>
    </dl>
  );
}
