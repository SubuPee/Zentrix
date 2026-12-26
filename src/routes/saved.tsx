import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "@/lib/cart";
import { useCatalog } from "@/lib/catalog";
import { defaultPick } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";
import { Btn } from "@/components/ui-bits";

export const Route = createFileRoute("/saved")({
  head: () => ({ meta: [{ title: "Saved for later — Zentrix" }] }),
  component: Saved,
});

function Saved() {
  const { wishlist, toggleWish, add } = useCart();
  const { products } = useCatalog();
  const saved = wishlist
    .map((id) => products.find((product) => product.id === id))
    .filter((product) => product !== undefined);

  return (
    <div className="mx-auto max-w-7xl px-5 pt-6">
      <p className="text-sm text-muted-foreground">Home / Saved for later</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-4xl font-extrabold">Saved for later</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {saved.length} {saved.length === 1 ? "item" : "items"} saved for another day.
          </p>
        </div>
        <Link to="/shop" className="text-sm font-semibold text-primary">
          Continue shopping →
        </Link>
      </div>
      {saved.length ? (
        <motion.div layout className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {saved.map((product, index) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0, transition: { delay: index * 0.06 } }}
                exit={{ opacity: 0, scale: 0.92 }}
              >
                <ProductCard p={product} />
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Btn
                    variant="outline"
                    className="px-3 py-2 text-xs"
                    onClick={() => toggleWish(product.id)}
                  >
                    Remove
                  </Btn>
                  <Btn
                    className="px-3 py-2 text-xs"
                    disabled={product.stock <= 0}
                    onClick={() => add(defaultPick(product))}
                  >
                    {product.stock > 0 ? "Add to bag" : "Sold out"}
                  </Btn>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="mt-8 rounded-3xl bg-card px-6 py-16 text-center shadow-soft">
          <p className="text-3xl">♡</p>
          <h2 className="mt-3 text-xl font-bold">Your saved list is waiting</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Tap the heart on anything you love and it will be here.
          </p>
          <Link to="/shop">
            <Btn className="mt-6">Explore the collection</Btn>
          </Link>
        </div>
      )}
    </div>
  );
}
