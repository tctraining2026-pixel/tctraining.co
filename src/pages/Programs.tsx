import { PageHero } from "../components/PageHero";
import { useSite } from "../context/SiteContext";

export function Programs() {
  const { c } = useSite();

  return (
    <div>
      <PageHero title={c.programsTitle} lead={c.programsLead} />
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {c.programs.map((item, i) => (
            <article key={item} className="border border-navy/10 bg-paper p-5">
              <span className="text-sm font-bold text-gold-dark">{String(i + 1).padStart(2, "0")}</span>
              <h2 className="mt-2 text-lg font-semibold leading-8 text-navy">{item}</h2>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
