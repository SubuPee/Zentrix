import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ProductCard } from "@/components/ProductCard";

export const Route = createFileRoute("/brand/$name")({
  loader: ({ params, context }) => {
    const brand = context.catalog.brands.find((item) => item.slug === params.name);
    if (!brand) throw notFound();
    return {
      brand: brand.name,
      products: context.catalog.products.filter((product) => product.brandSlug === brand.slug),
    };
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.brand ?? "Brand"} — Zentrix` }] }),
  component: BrandPage,
});

function BrandPage() {
  const { brand, products: brandProducts } = Route.useLoaderData();
  return (
    <div className="mx-auto max-w-7xl px-5 pt-6">
      <p className="text-sm text-muted-foreground">
        <Link to="/brands" className="hover:text-primary">
          Brands
        </Link>{" "}
        / {brand}
      </p>
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-4 rounded-[2rem] bg-card p-7 shadow-soft md:p-12"
      >
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
          Curated at Zentrix
        </p>
        <h1 className="mt-3 text-4xl font-extrabold">{brand}</h1>
        <p className="mt-3 text-muted-foreground">
          {brandProducts.length} pieces in the current collection.
        </p>
      </motion.section>
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {brandProducts.map((product, index) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0, transition: { delay: index * 0.06 } }}
          >
            <ProductCard p={product} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
