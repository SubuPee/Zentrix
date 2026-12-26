import type { NavLink, Section } from "./content";
export type Variant = { id: number; color: string; size: string; price: number; stock: number };
export type Product = {
  id: string; // the slug, used in links and saved bags
  pid: number; // the backend's product number
  name: string;
  brand: string;
  brandSlug: string;
  category: string;
  type: string;
  price: number;
  mrp: number;
  rating: number;
  reviews: number;
  images: [string, ...string[]];
  colors: { name: string; swatch: string }[];
  sizes: string[];
  variants: Variant[];
  stock: number;
  description: string;
  specs: [string, string][];
  createdAt: number;
};

/* What GET /bootstrap returns, as far as this site uses it. */
export type Bootstrap = {
  products: {
    id: number;
    name: string;
    slug: string;
    cat: string;
    sub: string;
    brand: string;
    brandSlug: string;
    price: number;
    mrp: number;
    rating: number;
    reviews: number;
    gallery: string[];
    img: string;
    sizes: string[] | null;
    stock: number;
    desc: string | null;
    specs: [string, string][];
    createdAt: number;
    variants: {
      id: number;
      color: string | null;
      swatch: string | null;
      size: string | null;
      price: number;
      stock: number;
    }[];
  }[];
  brands: { name: string; slug: string; about: string; logo: string | null }[];
  content: {
    sections: Section[];
    nav: { header: NavLink[]; footer: NavLink[] };
    pages: { slug: string; title: string; content: string }[];
  };
  store: { name: string; email: string; phone: string; address: string };
  checkout: { codEnabled: boolean; codMaxOrder: number; returnDays: number };
};

export function toProduct(p: Bootstrap["products"][number]): Product {
  const colors = new Map<string, string>();
  for (const v of p.variants) if (v.color && !colors.has(v.color)) colors.set(v.color, v.swatch || "#ccc");
  const [first = p.img, ...rest] = p.gallery;
  return {
    id: p.slug,
    pid: p.id,
    name: p.name,
    brand: p.brand,
    brandSlug: p.brandSlug,
    category: p.cat,
    type: p.sub || p.cat,
    price: p.price,
    mrp: p.mrp,
    rating: p.rating,
    reviews: p.reviews,
    images: [first, ...rest],
    colors: [...colors].map(([name, swatch]) => ({ name, swatch })),
    sizes: p.sizes ?? [],
    variants: p.variants.map((v) => ({
      id: v.id,
      color: v.color ?? "",
      size: v.size ?? "",
      price: v.price,
      stock: v.stock,
    })),
    stock: p.stock,
    description: p.desc ?? "",
    specs: p.specs,
    createdAt: p.createdAt,
  };
}

export const variantOf = (p: Product, color: string, size: string) =>
  p.variants.find((v) => v.color === color && v.size === size);
/* What "Add to bag" uses where no size is asked for: M in the first colour if it's in stock, otherwise whatever is. */
export function defaultPick(p: Product) {
  const available = p.variants.filter((v) => v.stock > 0);
  const v =
    available.find((x) => x.size === "M" && x.color === (p.colors[0]?.name ?? "")) ??
    available.find((x) => x.size === "M") ??
    available[0] ??
    p.variants[0];
  return { id: p.id, color: v?.color ?? "", size: v?.size ?? "" };
}
export const offPercent = (p: Product) => (p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0);
export const ratingText = (p: Product) =>
  p.reviews ? `★ ${p.rating} · ${p.reviews} ${p.reviews === 1 ? "review" : "reviews"}` : "No reviews yet";
export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
