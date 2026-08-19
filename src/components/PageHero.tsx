import type { ReactNode } from "react";

export function PageHero({
  kicker,
  title,
  lead,
  children,
}: {
  kicker?: string;
  title: string;
  lead?: string;
  children?: ReactNode;
}) {
  return (
    <section className="geo-bg relative overflow-hidden text-cream">
      <div className="absolute inset-0 bg-navy/70" />
      <div className="relative mx-auto max-w-6xl px-4 py-16">
        {kicker && <p className="text-xs tracking-[0.2em] text-gold uppercase">{kicker}</p>}
        <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight md:text-4xl">{title}</h1>
        {lead && <p className="mt-4 max-w-2xl text-base leading-8 text-cream/80">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
