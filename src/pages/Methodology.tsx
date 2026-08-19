import { PageHero } from "../components/PageHero";
import { ProcessSteps } from "../components/ProcessSteps";
import { SectionHeader } from "../components/SectionHeader";
import { useSite } from "../context/SiteContext";

export function Methodology() {
  const { c } = useSite();

  return (
    <div>
      <PageHero title={c.methodTitle} lead={c.methodLead} />
      <section className="bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <ProcessSteps detailed />
        </div>
      </section>
      <section className="bg-cream">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <SectionHeader title={c.objectivesTitle} />
          <ol className="mt-10 grid gap-4 sm:grid-cols-2">
            {c.objectives.map((item, i) => (
              <li key={item} className="border border-navy/10 bg-paper px-5 py-5">
                <span className="text-sm font-bold text-gold-dark">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="mt-3 leading-7 text-navy">{item}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
