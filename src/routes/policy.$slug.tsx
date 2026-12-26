import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Accordion, Btn } from "@/components/ui-bits";
import { sectionsOf } from "@/lib/page-text";

export const Route = createFileRoute("/policy/$slug")({
  loader: ({ params, context }) => {
    const page = context.catalog.pages.find((item) => item.slug === params.slug);
    if (!page) throw notFound();
    return { title: page.title, ...sectionsOf(page.content) };
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.title ?? "Policy"} — Zentrix` }] }),
  component: Policy,
});

function Policy() {
  const policy = Route.useLoaderData();
  return (
    <div className="mx-auto max-w-5xl px-5 pt-6">
      <p className="text-sm text-muted-foreground">Home / Policies / {policy.title}</p>
      <section className="mt-4 overflow-hidden rounded-[2rem] bg-card shadow-soft">
        <div className="bg-secondary/70 p-7 md:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
            Zentrix information
          </p>
          <h1 className="mt-3 text-4xl font-extrabold">{policy.title}</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">{policy.intro}</p>
        </div>
        <div className="space-y-3 p-5 md:p-8">
          {policy.sections.map(({ title, body }, index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Accordion q={title}>
                <span className="whitespace-pre-line">{body}</span>
              </Accordion>
            </motion.div>
          ))}
        </div>
      </section>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card p-5 shadow-soft">
        <div>
          <p className="font-bold">Have a question?</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Our help center can point you in the right direction.
          </p>
        </div>
        <Link to="/faq">
          <Btn variant="outline">Visit help center</Btn>
        </Link>
      </div>
    </div>
  );
}
