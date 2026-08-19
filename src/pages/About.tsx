import { SectionHeader } from "../components/SectionHeader";
import { useSite } from "../context/SiteContext";

export function About() {
  const { c } = useSite();

  return (
    <div>
      <section className="relative isolate overflow-hidden bg-navy-deep text-cream">
        <img src="/brand/hero-2.png" alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-navy-deep/70" />
        <div className="absolute inset-0 geo-bg opacity-15" />
        <div className="relative mx-auto max-w-6xl px-4 py-20 md:py-28">
          <p className="text-xs tracking-[0.28em] text-gold">{c.presence}</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight md:text-5xl">{c.whoTitle}</h1>
          <p className="mt-6 max-w-3xl text-base leading-8 text-cream/85 md:text-lg md:leading-9">
            {c.whoBody}
          </p>
        </div>
      </section>

      <section className="bg-cream">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-20">
          <div className="grid gap-4 lg:grid-cols-2">
            <article className="border border-gold bg-navy p-7 text-cream md:p-10">
              <span className="text-sm font-bold text-gold">01</span>
              <h2 className="mt-4 text-3xl font-bold">{c.vision.title}</h2>
              <p className="mt-5 text-base leading-9 text-cream/85">{c.vision.text}</p>
            </article>
            <article className="border border-navy/10 bg-paper p-7 md:p-10">
              <span className="text-sm font-bold text-gold-dark">02</span>
              <h2 className="mt-4 text-3xl font-bold text-navy">{c.mission.title}</h2>
              <p className="mt-5 text-base leading-9 text-ink">{c.mission.text}</p>
            </article>
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-20">
          <SectionHeader title={c.valuesTitle} lead={c.valuesLead} />
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {c.values.map((value, i) => {
              const featured = i === 0;
              return (
                <li
                  key={value.t}
                  className={`flex min-h-44 flex-col border p-6 ${
                    featured ? "border-gold bg-navy text-cream" : "border-navy/10 bg-cream"
                  }`}
                >
                  <span className={`text-sm font-bold ${featured ? "text-gold" : "text-gold-dark"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className={`mt-4 text-lg font-bold ${featured ? "text-cream" : "text-navy"}`}>
                    {value.t}
                  </h3>
                  <p className={`mt-3 text-sm leading-7 ${featured ? "text-cream/80" : "text-muted"}`}>
                    {value.d}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="bg-cream">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-20">
          <SectionHeader title={c.principlesTitle} lead={c.principlesLead} />
          <ol className="mt-10 grid gap-4 sm:grid-cols-2">
            {c.principles.map((item, i) => (
              <li
                key={item.t}
                className={`flex min-h-40 flex-col border p-6 ${
                  i === 0 ? "border-gold bg-navy text-cream sm:col-span-2" : "border-navy/10 bg-paper"
                }`}
              >
                <span className={`text-sm font-bold ${i === 0 ? "text-gold" : "text-gold-dark"}`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className={`mt-3 text-xl font-bold ${i === 0 ? "text-cream" : "text-navy"}`}>
                  {item.t}
                </h3>
                <p className={`mt-3 text-sm leading-7 ${i === 0 ? "text-cream/80" : "text-muted"}`}>
                  {item.d}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="relative overflow-hidden bg-navy text-cream">
        <div className="absolute inset-0 geo-bg opacity-10" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[0.9fr_1.1fr] md:py-20">
          <div>
            <h2 className="text-3xl font-bold">{c.philosophyTitle}</h2>
            <div className="gold-rule mt-4" />
          </div>
          <div>
            <p className="text-2xl font-bold leading-10 text-gold md:text-3xl">{c.philosophyQuote}</p>
            <p className="mt-6 text-base leading-9 text-cream/85">{c.philosophy}</p>
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-20">
          <SectionHeader title={c.teamTitle} lead={c.teamLead} />
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {c.team.map((item, i) => (
              <li
                key={item}
                className={`border px-5 py-6 ${
                  i === 0 ? "border-gold bg-navy text-cream sm:col-span-2 lg:col-span-1" : "border-navy/10 bg-cream"
                }`}
              >
                <span className={`text-sm font-bold ${i === 0 ? "text-gold" : "text-gold-dark"}`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className={`mt-3 text-lg font-semibold leading-8 ${i === 0 ? "text-cream" : "text-navy"}`}>
                  {item}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-cream">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center md:py-20">
          <div className="gold-rule mx-auto" />
          <p className="mt-8 text-xl leading-10 text-navy md:text-2xl md:leading-[2.2]">
            {c.verse}
          </p>
          <p className="mt-4 text-sm text-gold-dark">{c.verseRef}</p>
        </div>
      </section>
    </div>
  );
}
