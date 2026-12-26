import { motion, AnimatePresence } from "framer-motion";
import { useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Btn({ variant = "primary", className, children, onClick, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "ink" }) {
  const [rip, setRip] = useState<{ x: number; y: number; id: number }[]>([]);
  return (
    <button
      {...rest}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const id = Date.now();
        setRip((p) => [...p, { x: e.clientX - r.left, y: e.clientY - r.top, id }]);
        setTimeout(() => setRip((p) => p.filter((q) => q.id !== id)), 600);
        onClick?.(e);
      }}
      className={cn(
        "relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-3 text-sm font-semibold transition-all duration-200 active:scale-[0.97] disabled:opacity-50",
        variant === "primary" && "bg-primary text-primary-foreground shadow-glow hover:brightness-105",
        variant === "outline" && "border border-primary text-primary hover:bg-accent",
        variant === "ink" && "bg-ink text-ink-foreground hover:bg-ink/90",
        className,
      )}
    >
      {rip.map((r) => (
        <motion.span key={r.id} className="pointer-events-none absolute rounded-full bg-primary-foreground/40" style={{ left: r.x, top: r.y, width: 10, height: 10, marginLeft: -5, marginTop: -5 }} initial={{ scale: 0, opacity: 0.7 }} animate={{ scale: 30, opacity: 0 }} transition={{ duration: 0.6 }} />
      ))}
      <span className="relative">{children}</span>
    </button>
  );
}

export function Accordion({ q, children }: { q: string; children: ReactNode }) {
  const [o, setO] = useState(false);
  return (
    <div className="rounded-2xl border bg-card">
      <button onClick={() => setO(!o)} className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold">
        {q}
        <motion.span animate={{ rotate: o ? 180 : 0 }} transition={{ duration: 0.3 }} className="text-primary">⌄</motion.span>
      </button>
      <AnimatePresence initial={false}>
        {o && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
            <div className="px-5 pb-4 text-sm text-muted-foreground">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!on)} className={cn("flex h-7 w-12 rounded-full p-1 transition-colors", on ? "justify-end bg-primary" : "justify-start bg-border")}>
      <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 30 }} className="h-5 w-5 rounded-full bg-card shadow-soft" />
    </button>
  );
}

export function Field({ label, type = "text", value, onChange }: { label: string; type?: string; value: string; onChange: (v: string) => void }) {
  const [f, setF] = useState(false);
  const up = f || value.length > 0;
  return (
    <label className="relative block">
      <motion.span animate={{ y: up ? -10 : 8, scale: up ? 0.78 : 1 }} transition={{ duration: 0.2 }} className={cn("pointer-events-none absolute left-4 top-2 origin-left text-sm", f ? "text-primary" : "text-muted-foreground")}>
        {label}
      </motion.span>
      <input type={type} value={value} onFocus={() => setF(true)} onBlur={() => setF(false)} onChange={(e) => onChange(e.target.value)} className="h-14 w-full rounded-2xl border bg-card px-4 pt-4 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15" />
    </label>
  );
}

export function CheckDraw({ size = 24, delay = 0, className }: { size?: number; delay?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <motion.path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay, ease: "easeOut" }} />
    </svg>
  );
}
