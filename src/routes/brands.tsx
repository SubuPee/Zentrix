import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Reveal } from "@/components/motion";
import { useCatalog } from "@/lib/catalog";

export const Route = createFileRoute("/brands")({
  head: () => ({ meta: [{ title: "Curated brands — Zentrix" }] }),
  component: Brands,
});

function Brands() {
  const { brands, products } = useCatalog();
  return (
    <div className="mx-auto max-w-7xl px-5 pt-6">
      <p className="text-sm text-muted-foreground">Home / Brands</p>
      <h1 className="mt-2 text-4xl font-extrabold">All brands</h1>
      <p className="mt-2 text-muted-foreground">Meet the labels in our carefully selected edit.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {brands.map(({ name: brand, slug, about, logo }, index) => {
          const product = products.find((item) => item.brandSlug === slug);
          if (!product) return null;
          return (
            <Reveal key={brand} delay={index * 0.07}>
              <Link
                to="/brand/$name"
                params={{ name: slug }}
                className="group block overflow-hidden rounded-3xl bg-card shadow-soft transition-shadow hover:shadow-lift"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                  <motion.img
                    whileHover={{ scale: 1.04 }}
                    transition={{ duration: 0.5 }}
                    src={logo ?? product.images[0]}
                    alt={`${brand} collection`}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-4 left-4 rounded-xl bg-card/90 px-4 py-2 text-lg font-extrabold">
                    {brand}
                  </span>
                </div>
                <div className="p-5">
                  <p className="text-sm text-muted-foreground">
                    {about || "Discover the latest edit."}
                  </p>
                  <p className="mt-4 text-sm font-bold text-primary">Explore the brand →</p>
                </div>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
