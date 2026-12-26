/* The words, photos and links staff edit in the dashboard (Storefront › Homepage). What each section holds, and what it
   starts with, is listed in bloom-backend/src/content/zentrix.ts. */
import { Link } from "@tanstack/react-router";
import { Fragment, type ReactNode } from "react";
import { Counter } from "@/components/motion";

type Button = { cta: string; link: string };
export type Num = { value: string; label: string };
export type Sections = {
  hero: Button & {
    tag: string;
    heading: string;
    text: string;
    cta2: string;
    link2: string;
    photo: string;
    noteTop: string;
    note: string;
    numbers: Num[];
  };
  "new-arrivals": Button & { heading: string };
  "about-top": Button & {
    tag: string;
    heading: string;
    text: string;
    photo: string;
    numbers: Num[];
  };
  "about-values": {
    tag: string;
    heading: string;
    values: { icon: string; title: string; text: string }[];
  };
  "about-end": Button & { heading: string; text: string };
  footer: { tagline: string; copyright: string };
};
export type Section = {
  type: string;
  page: string;
  visible: boolean;
  config: Sections[keyof Sections];
};
export type NavLink = { label: string; href: string; children: { label: string; href: string }[] };

type HasSections = { sections: Section[] };
export function content<K extends keyof Sections>(c: HasSections, type: K): Sections[K] {
  const s = c.sections.find((x) => x.type === type);
  if (!s) throw new Error(`The backend didn't send the "${type}" section`);
  return s.config as Sections[K];
}
/** The homepage's sections, in the order set in the dashboard, without the hidden ones. */
export const homeSections = (c: HasSections) =>
  c.sections.filter((s) => s.page === "Homepage" && s.visible);

/** Text from the dashboard: *stars* make orange words, and a new line starts a new line. */
export const rich = (text: string): ReactNode =>
  text.split("\n").map((line, n) => (
    <Fragment key={n}>
      {n > 0 && <br />}
      {line.split(/\*([^*]+)\*/).map((part, i) =>
        i % 2 ? (
          <span key={i} className="text-primary">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </Fragment>
  ));
/** Each word of a headline, and whether it's between *stars*. */
export const wordsOf = (text: string) =>
  text.split(/\*([^*]+)\*/).flatMap((part, i) =>
    part
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => ({ word, accent: i % 2 === 1 })),
  );

/** A link typed in the dashboard: a page of this site, or any other address. */
export function SiteLink({
  href,
  className = "",
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  if (!/^\/[^?#]*$/.test(href))
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  return (
    <Link to={href as "/"} className={className}>
      {children}
    </Link>
  );
}
/** Counts up to the first number in the text: "100K+", "₹5,000", "2019". Text without one is shown as it is. */
export function Figure({ value }: { value: string }) {
  const m = value.match(/^(\D*)(\d+)(?![\d.,]*\d)(.*)$/);
  return m ? (
    <Counter prefix={m[1] ?? ""} value={Number(m[2])} suffix={m[3] ?? ""} />
  ) : (
    <>{value}</>
  );
}
