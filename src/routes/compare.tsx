import { createFileRoute, Link } from "@tanstack/react-router";
import { useCart } from "@/lib/cart";
import { useCatalog } from "@/lib/catalog";
import { defaultPick, inr, ratingText, type Product } from "@/lib/products";
import { Btn } from "@/components/ui-bits";

export const Route = createFileRoute("/compare")({
  validateSearch: (search: Record<string, unknown>) => ({
    items: typeof search["items"] === "string" ? search["items"] : "",
  }),
  head: () => ({ meta: [{ title: "Compare products — Zentrix" }] }),
  component: Compare,
});

function Compare() {
  const { items } = Route.useSearch();
  const { add } = useCart();
  const { products } = useCatalog();
  const compared: Product[] = items
    .split(",")
    .map((id) => products.find((product) => product.id === id))
    .filter((product): product is Product => product !== undefined)
    .slice(0, 3);
  const rows: { label: string; value: (product: Product) => string }[] = [
    { label: "Price", value: (product) => inr(product.price) },
    { label: "Category", value: (product) => product.category },
    { label: "Type", value: (product) => product.type },
    { label: "Rating", value: ratingText },
    {
      label: "Available colors",
      value: (product) => product.colors.map((color) => color.name).join(", "),
    },
    {
      label: "Availability",
      value: (product) => (product.stock > 0 ? "In stock" : "Out of stock"),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 pt-6">
      <p className="text-sm text-muted-foreground">Home / Compare products</p>
      <h1 className="mt-2 text-4xl font-extrabold">Compare products</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        See the details side by side and find the right fit.
      </p>
      {compared.length < 2 ? (
        <div className="mt-8 rounded-3xl bg-card p-10 text-center shadow-soft">
          <h2 className="text-xl font-bold">Choose at least two products</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Select Compare on two or three items from the shop to see them here.
          </p>
          <Link to="/shop">
            <Btn className="mt-5">Browse products</Btn>
          </Link>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-3xl bg-card p-4 shadow-soft md:p-6">
          <div
            className="grid min-w-[640px]"
            style={{ gridTemplateColumns: `150px repeat(${compared.length}, minmax(180px, 1fr))` }}
          >
            <div className="border-b p-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Product
            </div>
            {compared.map((product) => (
              <div key={product.id} className="border-b p-3">
                <Link
                  to="/product/$id"
                  params={{ id: product.id }}
                  className="block overflow-hidden rounded-2xl bg-muted"
                >
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </Link>
                <Link
                  to="/product/$id"
                  params={{ id: product.id }}
                  className="mt-3 block text-sm font-bold hover:text-primary"
                >
                  {product.name}
                </Link>
                <p className="mt-1 text-xs text-muted-foreground">{product.brand}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Btn
                    className="px-3 py-2 text-xs"
                    disabled={product.stock <= 0}
                    onClick={() => add(defaultPick(product))}
                  >
                    Add to bag
                  </Btn>
                  <Link
                    to="/compare"
                    search={{
                      items: compared
                        .filter((item) => item.id !== product.id)
                        .map((item) => item.id)
                        .join(","),
                    }}
                    className="rounded-full border px-3 py-2 text-xs font-semibold hover:border-primary hover:text-primary"
                  >
                    Remove
                  </Link>
                </div>
              </div>
            ))}
            {rows.map(({ label, value }) => (
              <div key={label} className="contents">
                <div className="border-b p-3 text-sm font-semibold text-muted-foreground">
                  {label}
                </div>
                {compared.map((product) => (
                  <div key={`${label}-${product.id}`} className="border-b p-3 text-sm">
                    {value(product)}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
