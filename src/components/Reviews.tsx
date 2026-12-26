import { motion } from "framer-motion";
import { useState, type FormEvent } from "react";
import { call, messageOf } from "@/lib/api";
import type { Product } from "@/lib/products";
import { Btn, Field } from "./ui-bits";

export type Review = {
  id: number;
  name: string;
  rating: number;
  title: string | null;
  body: string;
  reply: string | null;
  verified: boolean;
  at: number;
};

export function Reviews({ product, reviews }: { product: Product; reviews: Review[] }) {
  const share = (stars: number) =>
    reviews.length
      ? Math.round((reviews.filter((r) => r.rating === stars).length / reviews.length) * 100)
      : 0;
  return (
    <div className="grid gap-8 md:grid-cols-[200px_1fr]">
      <div>
        <p className="text-5xl font-extrabold">{product.reviews ? product.rating : "–"}</p>
        <p className="text-sm text-muted-foreground">
          {product.reviews
            ? `${product.reviews} ${product.reviews === 1 ? "rating" : "ratings"}`
            : "No reviews yet"}
        </p>
      </div>
      <div>
        <div className="space-y-2">
          {[5, 4, 3, 2, 1].map((stars, i) => (
            <div key={stars} className="flex items-center gap-3 text-sm">
              <span className="w-6">{stars}★</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="h-full rounded-full bg-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${share(stars)}%` }}
                  transition={{ duration: 0.9, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
              <span className="w-10 text-right text-muted-foreground">{share(stars)}%</span>
            </div>
          ))}
        </div>
        <div className="mt-6 space-y-3">
          {reviews.map((review) => (
            <article key={review.id} className="rounded-2xl bg-card p-4 text-sm shadow-soft">
              <p className="font-semibold">
                <span className="text-primary">{"★".repeat(review.rating)}</span> {review.title}
              </p>
              <p className="mt-1 text-muted-foreground">{review.body}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                {review.name}
                {review.verified && " · Verified buyer"}
              </p>
              {review.reply && (
                <p className="mt-2 rounded-xl bg-muted p-3 text-xs">Zentrix: {review.reply}</p>
              )}
            </article>
          ))}
        </div>
        <ReviewForm productId={product.pid} />
      </div>
    </div>
  );
}

function ReviewForm({ productId }: { productId: number }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (![name, email, title, body].every((value) => value.trim())) {
      setNotice("Please fill in every field.");
      return;
    }
    setBusy(true);
    try {
      await call("/reviews", { productId, email: email.trim(), name, rating, title, body });
      setNotice("Thank you! Your review will show here once we've checked it.");
      setOpen(false);
    } catch (cause) {
      setNotice(messageOf(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6">
      {!open && !notice.startsWith("Thank") && (
        <Btn variant="outline" onClick={() => setOpen(true)}>
          Write a review
        </Btn>
      )}
      {open && (
        <form
          onSubmit={(event) => void submit(event)}
          className="grid gap-4 rounded-2xl bg-card p-5 shadow-soft sm:grid-cols-2"
        >
          <div className="flex gap-1 text-2xl sm:col-span-2">
            {[1, 2, 3, 4, 5].map((stars) => (
              <button
                key={stars}
                type="button"
                aria-label={`${stars} stars`}
                aria-pressed={rating === stars}
                onClick={() => setRating(stars)}
                className={stars <= rating ? "text-primary" : "text-muted-foreground"}
              >
                ★
              </button>
            ))}
          </div>
          <Field label="Your name" value={name} onChange={setName} />
          <Field label="Email (not shown)" type="email" value={email} onChange={setEmail} />
          <div className="sm:col-span-2">
            <Field label="Title" value={title} onChange={setTitle} />
          </div>
          <textarea
            aria-label="Your review"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={4}
            placeholder="How does it fit and feel?"
            className="rounded-2xl border bg-background p-4 text-sm outline-none focus:border-primary sm:col-span-2"
          />
          <Btn type="submit" disabled={busy} className="w-fit">
            {busy ? "Sending…" : "Send review"}
          </Btn>
        </form>
      )}
      {notice && (
        <p role="status" className="mt-3 text-sm text-muted-foreground">
          {notice}
        </p>
      )}
    </div>
  );
}
