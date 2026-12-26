import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import hero from "@/assets/hero.jpg";
import { Reveal } from "@/components/motion";
import { Btn } from "@/components/ui-bits";
import { useCatalog } from "@/lib/catalog";
import { content, Figure, rich, SiteLink } from "@/lib/content";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Our story — Zentrix" },
      {
        name: "description",
        content: "Meet Zentrix: thoughtfully curated fashion for a better tomorrow.",
      },
    ],
  }),
  component: About,
});

/* Everything here is edited in the dashboard: Storefront › Homepage › About page. */
function About() {
  const catalog = useCatalog();
  const top = content(catalog, "about-top"),
    values = content(catalog, "about-values"),
    end = content(catalog, "about-end");
  return (
    <div className="mx-auto max-w-7xl px-5 pt-6">
      <p className="text-sm text-muted-foreground">Home / About us</p>
      <section className="mt-4 grid overflow-hidden rounded-[2rem] bg-card shadow-soft md:grid-cols-2">
        <div className="flex flex-col justify-center p-7 md:p-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">{top.tag}</p>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight md:text-6xl">
            {rich(top.heading)}
          </h1>
          <p className="mt-5 max-w-lg text-muted-foreground">{top.text}</p>
          {top.cta && (
            <SiteLink href={top.link}>
              <Btn className="mt-7 self-start">{top.cta}</Btn>
            </SiteLink>
          )}
        </div>
        <motion.img
          initial={{ scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.8 }}
          src={top.photo || hero}
          alt=""
          className="h-full min-h-72 w-full object-cover"
        />
      </section>
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {top.numbers.map(({ value, label }, index) => (
          <Reveal
            key={index}
            delay={index * 0.06}
            className="rounded-2xl bg-card p-5 text-center shadow-soft"
          >
            <p className="text-3xl font-extrabold">
              <Figure value={value} />
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{label}</p>
          </Reveal>
        ))}
      </div>
      <section className="mt-16">
        <Reveal>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">{values.tag}</p>
          <h2 className="mt-2 text-3xl font-extrabold">{values.heading}</h2>
        </Reveal>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {values.values.map(({ icon, title, text }, index) => (
            <Reveal
              key={index}
              delay={index * 0.08}
              className="rounded-3xl bg-card p-6 shadow-soft"
            >
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-accent text-xl text-primary">
                {icon}
              </span>
              <h3 className="mt-4 text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="mt-12 rounded-3xl bg-ink p-8 text-ink-foreground md:flex md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold">{end.heading}</h2>
          <p className="mt-2 text-sm opacity-70">{end.text}</p>
        </div>
        {end.cta && (
          <SiteLink href={end.link}>
            <Btn className="mt-5 md:mt-0">{end.cta}</Btn>
          </SiteLink>
        )}
      </section>
    </div>
  );
}
