import { createFileRoute, Link } from "@tanstack/react-router";
import { Accordion, Btn } from "@/components/ui-bits";
import { useCatalog } from "@/lib/catalog";
import { questionsOf } from "@/lib/page-text";

export const Route = createFileRoute("/faq")({
  head: () => ({ meta: [{ title: "Help center — Zentrix" }] }),
  component: FAQ,
});

function FAQ() {
  const page = useCatalog().pages.find((item) => item.slug === "faq");
  const questions = questionsOf(page?.content ?? "");
  return (
    <div className="mx-auto max-w-5xl px-5 pt-6">
      <p className="text-sm text-muted-foreground">Home / Help center</p>
      <div className="mt-3 rounded-[2rem] bg-card p-7 shadow-soft md:p-12">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
          We're here to help
        </p>
        <h1 className="mt-3 text-4xl font-extrabold">Frequently asked questions</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Quick answers about shopping, checkout, delivery, and returns.
        </p>
        <div className="mt-8 space-y-3">
          {questions.map(({ question, answer }) => (
            <Accordion key={question} q={question}>
              {answer}
            </Accordion>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-secondary/70 p-5">
          <div>
            <p className="font-bold">Still need a hand?</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Send us a message and we'll get back to you.
            </p>
          </div>
          <Link to="/contact">
            <Btn>Contact us →</Btn>
          </Link>
        </div>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {(
          [
            ["Shipping", "shipping"],
            ["Returns", "returns"],
            ["Payments", "payments"],
          ] as const
        ).map(([label, slug]) => (
          <Link
            key={slug}
            to="/policy/$slug"
            params={{ slug }}
            className="rounded-2xl bg-card p-5 text-sm font-semibold shadow-soft transition hover:-translate-y-1"
          >
            {label} policy <span className="float-right text-primary">→</span>
          </Link>
        ))}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Link
          to="/stores"
          className="rounded-2xl bg-card p-5 text-sm font-semibold shadow-soft transition hover:-translate-y-1"
        >
          Find a store <span className="float-right text-primary">→</span>
        </Link>
        <Link
          to="/report-issue"
          className="rounded-2xl bg-card p-5 text-sm font-semibold shadow-soft transition hover:-translate-y-1"
        >
          Report an issue <span className="float-right text-primary">→</span>
        </Link>
      </div>
    </div>
  );
}
