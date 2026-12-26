import { describe, expect, it } from "vitest";
import { canCancel, days, progress } from "@/lib/orders";
import { questionsOf, sectionsOf } from "@/lib/page-text";
import { defaultPick, toProduct, variantOf } from "@/lib/products";

const raw = {
  id: 7, name: "Knit", slug: "knit", cat: "Women", sub: "Knitwear", brand: "Nordwell", brandSlug: "nordwell", price: 100, mrp: 150,
  rating: 0, reviews: 0, img: "a.jpg", gallery: ["a.jpg", "b.jpg"], sizes: ["S", "M"], stock: 3, desc: null, specs: [], createdAt: 1,
  variants: [
    { id: 1, color: "Cream", swatch: "#eee", size: "S", price: 100, stock: 2 },
    { id: 2, color: "Cream", swatch: "#eee", size: "M", price: 120, stock: 0 },
    { id: 3, color: "Sand", swatch: null, size: "M", price: 100, stock: 1 },
  ],
};

describe("products from the backend", () => {
  it("keeps the slug as the id, so links and saved bags still work", () => {
    expect(toProduct(raw)).toMatchObject({ id: "knit", pid: 7, type: "Knitwear" });
  });
  it("lists each colour once", () => {
    expect(toProduct(raw).colors.map((c) => c.name)).toEqual(["Cream", "Sand"]);
  });
  it("finds the exact size and colour, with its own price", () => {
    expect(variantOf(toProduct(raw), "Cream", "M")?.price).toBe(120);
    expect(variantOf(toProduct(raw), "Cream", "XL")).toBeUndefined();
  });
  it("never picks a sold-out size when another is in stock", () => {
    expect(defaultPick(toProduct(raw))).toEqual({ id: "knit", color: "Sand", size: "M" });
  });
});

describe("order progress", () => {
  it("groups the backend's statuses into the four steps shown", () => {
    const { label, steps } = progress({ status: "in_transit", events: [{ status: "placed", at: 1, note: null }] });
    expect(label).toBe("Shipped");
    expect(steps.map((s) => s.done)).toEqual([true, true, true, false]);
  });
  it("shows how far a cancelled order got", () => {
    const { label, steps } = progress({ status: "cancelled", events: [{ status: "placed", at: 1, note: null }] });
    expect(label).toBe("Cancelled");
    expect(steps.map((s) => s.done)).toEqual([true, false, false, false]);
  });
  it("allows cancelling only before the order ships", () => {
    expect(canCancel("packing")).toBe(true);
    expect(canCancel("shipped")).toBe(false);
  });
  it("describes delivery times", () => {
    expect(days({ minDays: 3, maxDays: 5 })).toBe("3–5 business days");
    expect(days({ minDays: 0, maxDays: 0 })).toBe("Today");
  });
});

describe("page text", () => {
  it("splits headings and questions", () => {
    expect(sectionsOf("Hi\n\n## A\n\none\n\n## B\n\ntwo")).toEqual({ intro: "Hi", sections: [{ title: "A", body: "one" }, { title: "B", body: "two" }] });
    expect(questionsOf("Q: Why?\nA: Because.\n\n## More\n\nQ: How?\nA: So.")).toEqual([{ question: "Why?", answer: "Because." }, { question: "How?", answer: "So." }]);
  });
});
