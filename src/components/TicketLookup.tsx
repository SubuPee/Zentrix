import { useState, type FormEvent } from "react";
import { call, messageOf } from "@/lib/api";
import { Btn, Field } from "./ui-bits";

export type Ticket = {
  number: string;
  status: string;
  subject: string;
  thread: { from: string; at: number; text: string }[];
};

/* Shows the replies to a support ticket, found by its number and the email it was sent with. */
export function TicketLookup() {
  const [number, setNumber] = useState("");
  const [email, setEmail] = useState("");
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const send = async (path: "lookup" | "reply", event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const id = encodeURIComponent(number.trim().toUpperCase());
      setTicket(await call<Ticket>(`/tickets/${id}/${path}`, { email: email.trim(), text: reply }));
      if (path === "reply") setReply("");
    } catch (cause) {
      const message = messageOf(cause);
      setError(
        message === "Ticket not found" ? "No ticket matches that number and email." : message,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mt-6 rounded-3xl bg-card p-6 shadow-soft md:p-8">
      <h2 className="text-xl font-bold">Already have a ticket?</h2>
      <p className="mt-1 text-sm text-muted-foreground">See our reply or add to the conversation.</p>
      <form
        onSubmit={(event) => void send("lookup", event)}
        className="mt-5 grid items-center gap-4 sm:grid-cols-[1fr_1fr_auto]"
      >
        <Field label="Ticket number" value={number} onChange={setNumber} />
        <Field label="Email address" type="email" value={email} onChange={setEmail} />
        <Btn type="submit" disabled={busy || !number.trim() || !email.trim()}>
          Find ticket
        </Btn>
      </form>
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}
      {ticket && (
        <div className="mt-6">
          <p className="text-sm font-bold">
            {ticket.number} · {ticket.subject}{" "}
            <span className="font-normal text-muted-foreground">
              ({ticket.status.replace(/_/g, " ")})
            </span>
          </p>
          <div className="mt-3 space-y-2">
            {ticket.thread.map((message) => (
              <div
                key={message.at}
                className={`max-w-xl rounded-2xl p-3 text-sm ${message.from === "you" ? "ml-auto bg-accent text-accent-foreground" : "bg-muted"}`}
              >
                <p className="text-xs font-semibold capitalize opacity-70">{message.from}</p>
                <p className="mt-1 whitespace-pre-line">{message.text}</p>
              </div>
            ))}
          </div>
          {ticket.status !== "closed" && (
            <form onSubmit={(event) => void send("reply", event)} className="mt-4 flex gap-2">
              <input
                aria-label="Your reply"
                value={reply}
                onChange={(event) => setReply(event.target.value)}
                placeholder="Write a reply"
                className="h-12 min-w-0 flex-1 rounded-xl border bg-background px-4 text-sm outline-none focus:border-primary"
              />
              <Btn type="submit" disabled={busy || !reply.trim()}>
                Send
              </Btn>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
