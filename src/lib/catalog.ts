import { queryOptions } from "@tanstack/react-query";
import { useRouteContext } from "@tanstack/react-router";
import { call } from "./api";
import { toProduct, type Bootstrap } from "./products";

const FRESH_FOR = 30_000;

async function load() {
  const data = await call<Bootstrap>("/bootstrap");
  return {
    products: data.products.map(toProduct),
    brands: data.brands.map(({ name, slug, about, logo }) => ({ name, slug, about, logo })),
    pages: data.content.pages.map(({ slug, title, content }) => ({ slug, title, content })),
    sections: data.content.sections,
    nav: data.content.nav,
    store: data.store,
    checkout: data.checkout,
  };
}
export type Catalog = Awaited<ReturnType<typeof load>>;

/* On the server the catalogue is shared by every visitor for 30 seconds. */
let shared: { at: number; data: Promise<Catalog> } | undefined;
function loadShared() {
  if (!import.meta.env.SSR) return load();
  if (!shared || Date.now() - shared.at > FRESH_FOR) {
    const entry = { at: Date.now(), data: load() };
    shared = entry;
    entry.data.catch(() => {
      if (shared === entry) shared = undefined; // don't remember a failure
    });
  }
  return shared.data;
}
export const catalogQuery = queryOptions({
  queryKey: ["catalog"],
  queryFn: loadShared,
  staleTime: FRESH_FOR,
  retry: false,
});

/* Products, brands, pages and settings, loaded by the root route before any page shows. */
export const useCatalog = (): Catalog =>
  useRouteContext({ from: "__root__", select: (context) => context.catalog });
