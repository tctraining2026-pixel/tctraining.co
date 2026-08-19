import { PageHero } from "../components/PageHero";
import { useSite } from "../context/SiteContext";

export function Sectors() {
  const { c } = useSite();

  return (
    <div>
      <PageHero title={c.sectorsTitle} lead={c.audience} />
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-6 md:grid-cols-2">
          {c.sectors.map((item) => (
            <article key={item.t} className="bg-cream p-8">
              <h2 className="text-2xl font-bold text-navy">{item.t}</h2>
              <p className="mt-3 leading-8 text-muted">{item.d}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
