import { useBrand } from "../admin/brand";
import { PageHero } from "../components/PageHero";
import { legal } from "../data/legal";
import { useSite } from "../context/SiteContext";

export function Services() {
  const { c } = useSite();
  const brand = useBrand();
  const consultingLead = c.consultingLead
    .replace(legal.shared.instituteAr, brand.instituteAr)
    .replace(legal.shared.instituteEn, brand.instituteEn);

  return (
    <div>
      <PageHero title={c.trainingTitle} lead={c.trainingLead} />
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-6 md:grid-cols-2">
          {c.trainingGroups.map((group) => (
            <article key={group.title} className="border border-navy/10 bg-paper p-6">
              <h2 className="text-xl font-bold text-navy">{group.title}</h2>
              <ul className="mt-4 space-y-2 text-sm leading-7 text-ink">
                {group.items.map((item) => (
                  <li key={item}>— {item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-cream">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-3xl font-bold text-navy">{c.consultingTitle}</h2>
          <p className="mt-4 max-w-3xl leading-8 text-muted">{consultingLead}</p>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {c.consultingGroups.map((group) => (
              <article key={group.title} className="bg-paper p-6">
                <h3 className="text-xl font-bold text-navy">{group.title}</h3>
                <ul className="mt-4 space-y-2 text-sm leading-7 text-ink">
                  {group.items.map((item) => (
                    <li key={item}>— {item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
