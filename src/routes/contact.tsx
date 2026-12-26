import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState, type FormEvent } from "react";
import { TicketLookup, type Ticket } from "@/components/TicketLookup";
import { Field, Btn } from "@/components/ui-bits";
import { call, messageOf } from "@/lib/api";
import { useCatalog } from "@/lib/catalog";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Contact us — Zentrix" }] }),
  component: Contact,
});

function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const { store } = useCatalog();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message.trim()) {
      setNotice("Please add your name, a valid email, and a message.");
      return;
    }
    setBusy(true);
    try {
      const ticket = await call<Ticket>("/tickets", {
        name,
        email: email.trim(),
        subject: "Message from the contact page",
        topic: "General",
        message,
      });
      setNotice(`Thanks, we've got your message. Your ticket number is ${ticket.number}.`);
      setMessage("");
    } catch (cause) {
      setNotice(messageOf(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-5 pt-6">
      <p className="text-sm text-muted-foreground">Home / Contact</p>
      <div className="mt-2">
        <h1 className="text-4xl font-extrabold">
          Get in <span className="text-primary">touch</span>
        </h1>
        <p className="mt-2 text-muted-foreground">
          We'd love to hear from you. Our team is here to help.
        </p>
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-[0.8fr_1.2fr]">
        <section className="rounded-3xl bg-ink p-7 text-ink-foreground shadow-soft">
          <h2 className="text-xl font-bold">We're here to help</h2>
          <p className="mt-2 text-sm opacity-65">
            For questions about an order, delivery, or a product, check our help pages or send us a
            message.
          </p>
          <div className="mt-8 space-y-5">
            {[
              ["✉", "Email us", store.email],
              ["☎", "Call us", store.phone],
              ["◷", "Hours", "Monday – Saturday · 9 am – 6 pm"],
              ["⌖", "Visit", store.address],
            ].map(([icon, label, value]) => (
              <div key={label} className="flex gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground">
                  {icon}
                </span>
                <div>
                  <p className="text-sm font-semibold">{label}</p>
                  <p className="mt-1 text-sm opacity-65">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
        <form onSubmit={(event) => void submit(event)} className="rounded-3xl bg-card p-6 shadow-soft md:p-8">
          <h2 className="text-xl font-bold">Send a message</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" value={name} onChange={setName} />
            <Field label="Email address" type="email" value={email} onChange={setEmail} />
          </div>
          <label className="mt-4 block text-sm font-medium">
            How can we help?
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={5}
              className="mt-2 w-full resize-y rounded-2xl border bg-background p-4 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/15"
              placeholder="Tell us a little about what you need…"
            />
          </label>
          {notice && (
            <motion.p
              role="status"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 rounded-xl bg-accent p-3 text-sm text-accent-foreground"
            >
              {notice}
            </motion.p>
          )}
          <Btn type="submit" disabled={busy} className="mt-5 w-full sm:w-auto">
            {busy ? "Sending…" : "Send message"}
          </Btn>
        </form>
      </div>
      <TicketLookup />
    </div>
  );
}
