import { Link } from "react-router-dom";
import { useBrand } from "../admin/brand";
import { HeroSlider } from "../components/HeroSlider";
import { ProcessSteps } from "../components/ProcessSteps";
import { SectionHeader } from "../components/SectionHeader";
import { legal } from "../data/legal";
import { useSite } from "../context/SiteContext";

export function Home() {
  const { lang, c } = useSite();
  const brand = useBrand();
  const consultingLead = c.consultingLead
    .replace(legal.shared.instituteAr, brand.instituteAr)
    .replace(legal.shared.instituteEn, brand.instituteEn);
  const pillars = [
    { n: "01", t: c.trainingTitle, d: c.trainingLead, to: "/services" },
    { n: "02", t: c.consultingTitle, d: consultingLead, to: "/services" },
    { n: "03", t: c.methodTitle, d: c.methodLead, to: "/methodology" },
  ];

  return (
    <div>
      <HeroSlider />

      <section className="bg-cream">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <SectionHeader title={c.visionTitle} lead={c.ksaVision} />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {pillars.map((card, i) => (
              <Link
                key={card.t}
                to={card.to}
                className={`flex min-h-56 flex-col border p-6 ${
                  i === 0 ? "border-gold bg-navy text-cream" : "border-navy/10 bg-paper"
                }`}
              >
                <span className={`text-sm font-bold ${i === 0 ? "text-gold" : "text-gold-dark"}`}>
                  {card.n}
                </span>
                <h2 className={`mt-4 text-xl font-bold ${i === 0 ? "text-cream" : "text-navy"}`}>
                  {card.t}
                </h2>
                <p className={`mt-3 text-sm leading-7 ${i === 0 ? "text-cream/80" : "text-muted"}`}>
                  {card.d}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <ProcessSteps />
        </div>
      </section>

      <section className="bg-cream">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <SectionHeader title={c.whyTitle} lead={c.whyLead} />
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {c.why.map((item, i) => {
              const featured = i === 0;
              return (
                <li
                  key={item.t}
                  className={`flex min-h-52 flex-col border p-6 ${
                    featured ? "border-gold bg-navy text-cream" : "border-navy/10 bg-paper"
                  }`}
                >
                  <span className={`text-sm font-bold ${featured ? "text-gold" : "text-gold-dark"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className={`mt-4 text-xl font-bold ${featured ? "text-cream" : "text-navy"}`}>
                    {item.t}
                  </h3>
                  <p className={`mt-3 text-sm leading-7 ${featured ? "text-cream/80" : "text-muted"}`}>
                    {item.d}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="bg-navy text-cream">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold">{c.presence}</h2>
            <div className="gold-rule mt-4" />
            <p className="mt-4 leading-8 text-cream/80">
              {lang === "ar" ? brand.partnerLineAr : brand.partnerLineEn}
            </p>
            <Link
              to="/contact"
              className="mt-8 inline-block bg-gold px-5 py-3 text-sm font-semibold text-navy-deep"
            >
              {c.ctaContact}
            </Link>
          </div>
          <Link to="/programs" className="border border-cream/15 bg-navy-soft p-8">
            <p className="text-sm font-bold text-gold">04</p>
            <p className="mt-3 text-2xl font-bold">{c.programsTitle}</p>
            <p className="mt-3 text-sm leading-7 text-cream/70">{c.programsLead}</p>
          </Link>
        </div>
      </section>
    </div>
  );
}
