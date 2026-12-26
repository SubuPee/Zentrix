import { createFileRoute } from "@tanstack/react-router";
import { Fragment } from "react";
import { motion } from "framer-motion";
import hero from "@/assets/hero.jpg";
import { useCatalog } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { Magnetic, Parallax, Reveal } from "@/components/motion";
import { Btn } from "@/components/ui-bits";
import { content, Figure, homeSections, SiteLink, wordsOf } from "@/lib/content";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Zentrix — Fashion for a better tomorrow" },
      {
        name: "description",
        content: "Discover new-season jackets, knits and dresses from curated brands.",
      },
      { property: "og:title", content: "Zentrix — Fashion for a better tomorrow" },
      {
        property: "og:description",
        content: "Discover new-season jackets, knits and dresses from curated brands.",
      },
    ],
  }),
  component: Home,
});

/* Sections, their order and what's in them are set in the dashboard: Storefront › Homepage. */
function Home() {
  const show: Record<string, () => React.ReactNode> = {
    hero: () => <Hero />,
    "new-arrivals": () => <NewArrivals />,
  };
  return (
    <>
      {homeSections(useCatalog()).map((s) => (
        <Fragment key={s.type}>{show[s.type]?.()}</Fragment>
      ))}
    </>
  );
}

function Hero() {
  const h = content(useCatalog(), "hero");
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 pt-6 md:grid-cols-2">
      <div>
        {h.tag && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="inline-block rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground"
          >
            {h.tag}
          </motion.p>
        )}
        <h1 className="mt-5 text-5xl font-extrabold leading-[1.02] tracking-tight md:text-7xl">
          {wordsOf(h.heading).map(({ word, accent }, i) => (
            <span key={i} className="mr-3 inline-block overflow-hidden pb-1 align-bottom">
              <motion.span
                className={`inline-block ${accent ? "text-primary" : ""}`}
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.8, delay: 0.1 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                {word}
              </motion.span>
            </span>
          ))}
        </h1>
        <Reveal delay={0.4}>
          <p className="mt-5 max-w-md text-muted-foreground">{h.text}</p>
        </Reveal>
        <Reveal delay={0.5} className="mt-8 flex gap-3">
          {h.cta && (
            <Magnetic>
              <SiteLink href={h.link}>
                <Btn>{h.cta}</Btn>
              </SiteLink>
            </Magnetic>
          )}
          {h.cta2 && (
            <SiteLink href={h.link2}>
              <Btn variant="outline">{h.cta2}</Btn>
            </SiteLink>
          )}
        </Reveal>
        <div className="mt-12 flex gap-10">
          {h.numbers.map((n, i) => (
            <div key={i}>
              <p className="text-3xl font-extrabold">
                <Figure value={n.value} />
              </p>
              <p className="text-xs text-muted-foreground">{n.label}</p>
            </div>
          ))}
        </div>
      </div>
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative aspect-square overflow-hidden rounded-[2rem] bg-secondary"
      >
        <Parallax
          src={h.photo || hero}
          alt=""
          className="absolute inset-0 h-[115%] w-full object-cover"
        />
        {(h.note || h.noteTop) && (
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 4 }}
            className="glass absolute bottom-5 left-5 rounded-2xl px-4 py-3 shadow-soft"
          >
            <p className="text-xs text-muted-foreground">{h.noteTop}</p>
            <p className="font-bold">{h.note}</p>
          </motion.div>
        )}
      </motion.div>
    </section>
  );
}

function NewArrivals() {
  const catalog = useCatalog();
  const h = content(catalog, "new-arrivals");
  const products = [...catalog.products].sort((a, b) => b.createdAt - a.createdAt);
  return (
    <section className="mx-auto mt-24 max-w-7xl px-5">
      <Reveal className="flex items-end justify-between">
        <h2 className="text-3xl font-extrabold md:text-4xl">{h.heading}</h2>
        {h.cta && (
          <SiteLink href={h.link} className="text-sm font-semibold text-primary">
            {h.cta}
          </SiteLink>
        )}
      </Reveal>
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {products.slice(0, 4).map((p, i) => (
          <Reveal key={p.id} delay={i * 0.07}>
            <ProductCard p={p} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
