import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState, type FormEvent } from "react";
import type { Ticket } from "@/components/TicketLookup";
import { Btn, Field } from "@/components/ui-bits";
import { call, messageOf, uploadPhoto } from "@/lib/api";

export const Route = createFileRoute("/report-issue")({
  head: () => ({ meta: [{ title: "Report an issue — Zentrix" }] }),
  component: ReportIssue,
});

function ReportIssue() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setNotice("Add your name and a valid email so we can reply.");
      return;
    }
    if (!category || description.trim().length < 10) {
      setNotice("Choose an issue type and add at least 10 characters of detail.");
      return;
    }
    setBusy(true);
    try {
      const ticket = await call<Ticket>("/tickets", {
        name,
        email: email.trim(),
        subject: `Issue report: ${category}`,
        topic: category,
        order: order.trim().toUpperCase() || null,
        message: description,
        attachments: attachment ? [await uploadPhoto(attachment)] : [],
      });
      setNotice(
        `Thanks, we've got your report. Your ticket number is ${ticket.number}. You can follow it on the Contact page.`,
      );
      setDescription("");
      setAttachment(null);
    } catch (cause) {
      setNotice(messageOf(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-5 pt-6">
      <p className="text-sm text-muted-foreground">Home / Help / Report an issue</p>
      <div className="mt-3 grid gap-6 md:grid-cols-[1fr_300px]">
        <form onSubmit={(event) => void submit(event)} className="rounded-3xl bg-card p-6 shadow-soft md:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
            We're listening
          </p>
          <h1 className="mt-3 text-3xl font-extrabold">Report an issue</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Tell us what went wrong and we'll help you find the next step.
          </p>
          <div className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" value={name} onChange={setName} />
              <Field label="Email address" type="email" value={email} onChange={setEmail} />
            </div>
            <label className="block text-sm font-medium">
              Issue type
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="mt-2 h-12 w-full rounded-xl border bg-background px-3 outline-none focus:border-primary"
              >
                <option value="">Choose an issue type</option>
                <option>Order or delivery</option>
                <option>Product information</option>
                <option>Payment question</option>
                <option>Website accessibility</option>
                <option>Other</option>
              </select>
            </label>
            <label className="block text-sm font-medium">
              Order number <span className="font-normal text-muted-foreground">(optional)</span>
              <input
                value={order}
                onChange={(event) => setOrder(event.target.value)}
                placeholder="e.g. ZX10001"
                className="mt-2 h-12 w-full rounded-xl border bg-background px-3 text-sm outline-none focus:border-primary"
              />
            </label>
            <label className="block text-sm font-medium">
              Description
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={5}
                placeholder="Please share a few details…"
                className="mt-2 w-full resize-y rounded-xl border bg-background p-3 text-sm outline-none focus:border-primary"
              />
            </label>
            <label className="block text-sm font-medium">
              Photo{" "}
              <span className="font-normal text-muted-foreground">(optional, up to 5 MB)</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={(event) => setAttachment(event.target.files?.[0] ?? null)}
                className="mt-2 block w-full text-sm text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-secondary file:px-4 file:py-2 file:font-semibold"
              />
            </label>
          </div>
          {notice && (
            <motion.p
              role="status"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 rounded-xl bg-accent p-3 text-sm text-accent-foreground"
            >
              {notice}
            </motion.p>
          )}
          <Btn type="submit" disabled={busy} className="mt-5">
            {busy ? "Sending…" : "Send report"}
          </Btn>
        </form>
        <aside className="h-fit rounded-3xl bg-ink p-6 text-ink-foreground shadow-soft">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary">?</span>
          <h2 className="mt-4 text-lg font-bold">Need help right now?</h2>
          <p className="mt-2 text-sm opacity-70">
            Browse common answers or send us a message.
          </p>
          <Link to="/faq" className="mt-5 inline-block text-sm font-bold text-primary">
            Visit help center →
          </Link>
        </aside>
      </div>
    </div>
  );
}
