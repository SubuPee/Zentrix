import { animate, motion, useInView, useMotionValue, useTransform, type HTMLMotionProps } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

export const EASE = [0.22, 1, 0.36, 1] as const;
export const SPRING = { type: "spring", stiffness: 300, damping: 30 } as const;

export function Reveal({ children, delay = 0, className, ...rest }: { children: ReactNode; delay?: number; className?: string } & HTMLMotionProps<"div">) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, ease: EASE, delay }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function Counter({ value, prefix = "", suffix = "", format }: { value: number; prefix?: string; suffix?: string; format?: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const [txt, setTxt] = useState(format ? format(0) : "0");
  useEffect(() => {
    if (!inView) return;
    const c = animate(mv, value, { duration: 1.1, ease: EASE, onUpdate: (v) => setTxt(format ? format(v) : Math.round(v).toString()) });
    return c.stop;
  }, [value, inView]);
  return <span ref={ref}>{prefix}{txt}{suffix}</span>;
}

export function Rolling({ value }: { value: number | string }) {
  return (
    <span className="relative inline-flex h-[1.2em] overflow-hidden align-middle">
      <motion.span key={value} initial={{ y: "100%" }} animate={{ y: 0 }} transition={SPRING} className="inline-block">
        {value}
      </motion.span>
    </span>
  );
}

export function Magnetic({ children, className }: { children: ReactNode; className?: string }) {
  const x = useMotionValue(0), y = useMotionValue(0);
  return (
    <motion.div
      className={className}
      style={{ x, y }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.2);
        y.set((e.clientY - r.top - r.height / 2) * 0.3);
      }}
      onMouseLeave={() => { animate(x, 0, SPRING); animate(y, 0, SPRING); }}
    >
      {children}
    </motion.div>
  );
}

export function Confetti({ fire }: { fire: number }) {
  const [bits, setBits] = useState<{ id: number; x: number; y: number; r: number; c: string }[]>([]);
  useEffect(() => {
    if (!fire) return;
    const cols = ["var(--primary)", "var(--success)", "var(--ink)", "oklch(0.85 0.15 85)"];
    setBits(Array.from({ length: 40 }, (_, i) => ({ id: fire * 100 + i, x: (Math.random() - 0.5) * 500, y: -Math.random() * 350 - 80, r: Math.random() * 720, c: cols[i % 4] ?? "var(--primary)" })));
    const t = setTimeout(() => setBits([]), 1600);
    return () => clearTimeout(t);
  }, [fire]);
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible">
      {bits.map((b) => (
        <motion.span
          key={b.id}
          className="absolute h-2.5 w-1.5 rounded-sm"
          style={{ background: b.c }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: b.x, y: [0, b.y, b.y + 400], rotate: b.r, opacity: [1, 1, 0] }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

export function Parallax({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const y = useMotionValue(0);
  const t = useTransform(y, (v) => v * 0.25);
  useEffect(() => {
    const on = () => y.set(window.scrollY);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return <motion.img src={src} alt={alt} style={{ y: t }} className={className} />;
}
