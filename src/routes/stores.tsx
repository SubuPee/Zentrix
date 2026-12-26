import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { call } from "@/lib/api";

type StoreLocation = { id: number; name: string; city: string; address: string; hours: string };

export const Route = createFileRoute("/stores")({
  head: () => ({ meta: [{ title: "Find a store — Zentrix" }] }),
  loader: () => call<StoreLocation[]>("/locations"),
  component: Stores,
});

function Stores() {
  const stores = Route.useLoaderData();
  const cities = [...new Set(stores.map((store) => store.city))].join(" · ");
  return (
    <div className="mx-auto max-w-7xl px-5 pt-6">
      <p className="text-sm text-muted-foreground">Home / Help / Store locator</p>
      <h1 className="mt-2 text-4xl font-extrabold">Find a store</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Find a nearby Zentrix location and check opening hours.
      </p>
      <div className="mt-7 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="space-y-3">
          {stores.map((store, index) => (
            <motion.article
              key={store.name}
              initial={{ opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0, transition: { delay: index * 0.07 } }}
              className="rounded-2xl bg-card p-5 shadow-soft"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-primary">{store.city}</p>
              <h2 className="mt-2 font-bold">{store.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{store.address}</p>
              <p className="mt-3 text-xs text-muted-foreground">Today · {store.hours}</p>
            </motion.article>
          ))}
        </section>
        <div
          aria-hidden="true"
          className="relative min-h-80 overflow-hidden rounded-3xl border bg-secondary/70 p-6"
        >
          <div
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "linear-gradient(35deg, transparent 47%, white 48%, white 50%, transparent 51%), linear-gradient(125deg, transparent 46%, white 47%, white 49%, transparent 50%), linear-gradient(90deg, transparent 49%, white 50%, transparent 51%)",
              backgroundSize: "120px 100px, 160px 120px, 90px 90px",
            }}
          />
          <p className="relative text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Our stores
          </p>
          {stores.map((store, index) => (
            <motion.span
              key={store.name}
              initial={{ y: -8, opacity: 0 }}
              animate={{ y: 0, opacity: 1, transition: { delay: index * 0.12 } }}
              title={store.name}
              className="absolute grid h-9 w-9 place-items-center rounded-full border-4 border-card bg-primary text-sm text-primary-foreground shadow-lift"
              style={{ left: `${20 + ((index * 25) % 70)}%`, top: `${34 + (index % 2) * 24}%` }}
            >
              ⌖
            </motion.span>
          ))}
          <div className="absolute bottom-5 left-5 rounded-xl bg-card/90 px-4 py-2 text-sm font-semibold shadow-soft">
            {cities}
          </div>
        </div>
      </div>
    </div>
  );
}
