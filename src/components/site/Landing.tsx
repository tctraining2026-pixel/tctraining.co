import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { useBrand, waLink } from "../../admin/brand";
import { useAdmin } from "../../admin/context";
import { bumpHourCount, hasBlockedWord, hourCount, overHourLimit, pushSecurityEvent } from "../../admin/security";
import { Icon } from "../../design/icons";
import { pad, useDesign, usePublicState, type ServiceKind } from "../../design/ui";

const HERO_MS = 6500;

function titleHtml(value: string) {
  return { __html: value };
}

export function Landing() {
  const { lang, t, content } = useDesign();
  const { service, setService } = usePublicState();
  const { hash } = useLocation();
  const root = useRef<HTMLDivElement>(null);
  const [hero, setHero] = useState(0);
  const [epoch, setEpoch] = useState(0);
  const [step, setStep] = useState(0);
  const [query, setQuery] = useState("");
  const [blogCat, setBlogCat] = useState("all");

  useEffect(() => {
    const raw = hash.replace("#", "");
    if (!raw) return;
    const target = raw === "training" || raw === "consulting" ? "services" : raw;
    if (raw === "training" || raw === "consulting") setService(raw);
    const el = document.getElementById(target);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = el.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  }, [hash, setService]);

  useEffect(() => {
    const id = window.setInterval(() => setHero((index) => (index + 1) % content.HERO.length), HERO_MS);
    return () => window.clearInterval(id);
  }, [epoch, content.HERO.length]);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const els = [...node.querySelectorAll(".reveal")];
    if (reduce || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const slide = content.HERO[hero][lang];
  const goHero = (index: number, manual: boolean) => {
    setHero((index + content.HERO.length) % content.HERO.length);
    if (manual) setEpoch((value) => value + 1);
  };

  const phaseOf = content.PHASES[content.STEPS[step].phase];
  const stepCopy = content.STEPS[step][lang];
  const goStep = (index: number) => setStep((index + content.STEPS.length) % content.STEPS.length);

  const q = query.trim().toLowerCase();
  const programmes = content.PROGRAMMES.map((item, index) => {
    const name = item[lang];
    const match = !q || name.toLowerCase().includes(q) || item.ar.includes(q) || item.en.toLowerCase().includes(q);
    return { item, index, name, match };
  });
  const shown = programmes.filter((item) => item.match).length;
  const posts = content.POSTS.filter((post) => blogCat === "all" || post.cat === blogCat);
  const postHref: Record<string, string> = {
    training: "/blog/measuring-training-impact",
    consulting: "/blog/smart-consulting",
  };

  return (
    <div ref={root}>
      <section className="hero" id="home">
        <div className="hero-slides">
          {content.HERO.map((item, index) => (
            <div className={index === hero ? "hero-slide on" : "hero-slide"} key={item.img + index}>
              <img src={item.img} alt="" aria-hidden="true" />
            </div>
          ))}
        </div>
        <div className="hero-shade" />
        <div className="wrap hero-in">
          <div className="hero-copy">
            <span className="hero-eyebrow">
              <span className="dot" />
              <span>{slide.eye}</span>
            </span>
            <h1 dangerouslySetInnerHTML={titleHtml(slide.title)} />
            <p>{slide.text}</p>
            <div className="hero-cta">
              <Link className="btn btn-gold" to="/#contact">
                <span>{t.heroCta1}</span>
                <Icon name="arrow" className="flip-x" />
              </Link>
              <Link className="btn btn-ghost" to="/#methodology">
                <span>{slide.cta || t.heroCta2}</span>
              </Link>
            </div>
          </div>
        </div>
        <div className="hero-arrows">
          <button type="button" aria-label="Previous slide" onClick={() => goHero(hero - 1, true)}>
            <Icon name="prev" className="flip-x" />
          </button>
          <button type="button" aria-label="Next slide" onClick={() => goHero(hero + 1, true)}>
            <Icon name="next" className="flip-x" />
          </button>
        </div>
        <div className="hero-nav">
          <div className="wrap hero-nav-in" role="tablist" aria-label="Hero slides">
            {content.HERO.map((item, index) => (
              <button
                key={item.en.tab}
                type="button"
                className={index === hero ? "hero-tab on" : "hero-tab"}
                role="tab"
                aria-selected={index === hero}
                onClick={() => goHero(index, true)}
              >
                <span className="bar">{index === hero ? <i key={epoch} /> : <i />}</span>
                <span className="t-num">{pad(index + 1)}</span>
                <span className="t-name">{item[lang].tab}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="vision-strip pattern-bg">
        <div className="wrap vision-in reveal">
          <div className="vision-badge">
            2030
            <br />
            <span style={{ fontSize: ".72rem", fontWeight: 600 }}>{t.visionBadgeSub}</span>
          </div>
          <div>
            <h2>{t.visionTitle}</h2>
            <p>{t.visionText}</p>
          </div>
          <Link className="btn btn-gold" to="/#about">
            {t.visionBtn}
          </Link>
        </div>
      </div>

      <section className="sec" id="overview">
        <div className="wrap">
          <div className="sec-head reveal">
            <span className="kicker">{t.ovKicker}</span>
            <h2 className="sec-title">{t.ovTitle}</h2>
            <p className="sec-lead">{t.ovLead}</p>
          </div>
          <div className="num-grid">
            <OverviewCard n="01" title={t.ov1T} text={t.ov1P} to="/#services" link={t.ovLink} onClick={() => setService("training")} />
            <OverviewCard n="02" title={t.ov2T} text={t.ov2P} to="/#consulting" link={t.ovLink} delay="d1" onClick={() => setService("consulting")} />
            <OverviewCard n="03" title={t.ov3T} text={t.ov3P} to="/#methodology" link={t.ov3Link} delay="d2" />
            <OverviewCard n="04" title={t.ov4T} text={t.ov4P} to="/#programmes" link={t.ov4Link} delay="d3" />
          </div>
        </div>
      </section>

      <section className="sec meth pattern-bg" id="methodology">
        <div className="wrap">
          <div className="sec-head reveal">
            <span className="kicker">{t.methKicker}</span>
            <h2 className="sec-title">{t.methTitle}</h2>
            <p className="sec-lead">{t.methLead}</p>
          </div>
          <div className="phase-row reveal" role="tablist" aria-label="Methodology phases">
            {content.PHASES.map((phase, index) => (
              <button
                key={phase.en}
                type="button"
                className={phase.steps.includes(step) ? "phase-chip on" : "phase-chip"}
                role="tab"
                onClick={() => goStep(phase.steps[0])}
              >
                <span className="pn">{pad(index + 1)}</span>
                <span className="pl">{phase[lang]}</span>
              </button>
            ))}
          </div>
          <div className="steps-rail reveal">
            {content.STEPS.map((item, index) => (
              <button key={item.en.t} type="button" className={index === step ? "step-dot on" : "step-dot"} onClick={() => goStep(index)}>
                <span className="sn">{pad(index + 1)}</span>
                <span className="sl">{item[lang].t}</span>
              </button>
            ))}
          </div>
          <div className="step-panel reveal">
            <div>
              <div className="big-n">{pad(step + 1)}</div>
              <div className="step-count" style={{ marginTop: 12 }}>
                <span>{pad(step + 1)}</span> / 08
              </div>
            </div>
            <div>
              <span className="phase-tag">
                {t.methPhase} {pad(content.STEPS[step].phase + 1)} · {phaseOf[lang]}
              </span>
              <h3>{stepCopy.t}</h3>
              <p>{stepCopy.d}</p>
              <ul>
                {stepCopy.pts.map((point) => (
                  <li key={point}>
                    <Icon name="check" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="step-nav">
              <button type="button" aria-label="Previous step" onClick={() => goStep(step - 1)}>
                <Icon name="prev" className="flip-x" />
              </button>
              <button type="button" aria-label="Next step" onClick={() => goStep(step + 1)}>
                <Icon name="next" className="flip-x" />
              </button>
            </div>
          </div>

          <h3 className="sub-h reveal" style={{ color: "#fff" }}>
            {t.goalsTitle}
          </h3>
          <p className="sub-lead reveal" style={{ color: "rgba(226,234,246,.75)" }}>
            {t.goalsLead}
          </p>
          <div className="team-list reveal">
            {content.GOALS.map((goal) => (
              <div className="team-item" key={goal.en}>
                <Icon name="target" />
                <span>{goal[lang]}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" id="edge">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="kicker">{t.edgeKicker}</span>
            <h2 className="sec-title">{t.edgeTitle}</h2>
            <p className="sec-lead">{t.edgeLead}</p>
          </div>
          <div className="pillar-grid">
            {content.PILLARS.map((pillar, index) => (
              <article className={index % 4 ? `pillar reveal d${index % 4}` : "pillar reveal"} key={pillar.en.t}>
                <span className="pn">{pad(index + 1)}</span>
                <div className="pi">
                  <Icon name={pillar.icon} />
                </div>
                <h3>{pillar[lang].t}</h3>
                <p>{pillar[lang].p}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec sec-alt" id="services">
        <div className="wrap">
          <div className="sec-head reveal">
            <span className="kicker">{t.svcKicker}</span>
            <h2 className="sec-title">{t.svcTitle}</h2>
            <p className="sec-lead">{t.svcLead}</p>
          </div>
          <div className="svc-tabs reveal" role="tablist" aria-label="Services">
            <ServiceTab kind="training" current={service} label={t.navTraining} icon="gradcap" onPick={setService} />
            <ServiceTab kind="consulting" current={service} label={t.navConsulting} icon="chart" onPick={setService} />
          </div>
          <ServicePane
            kind="training"
            current={service}
            image="/design/svc-training.jpg"
            title={t.svcTrainCapT}
            caption={t.svcTrainCapS}
            groups={content.SERVICES.training}
            lang={lang}
          />
          <ServicePane
            kind="consulting"
            current={service}
            image="/design/svc-consulting.jpg"
            title={t.svcConsCapT}
            caption={t.svcConsCapS}
            groups={content.SERVICES.consulting}
            lang={lang}
          />
        </div>
      </section>

      <section className="sec" id="programmes">
        <div className="wrap">
          <div className="sec-head reveal">
            <span className="kicker">{t.progKicker}</span>
            <h2 className="sec-title">{t.progTitle}</h2>
            <p className="sec-lead">{t.progLead}</p>
          </div>
          <div className="prog-tools reveal">
            <div className="search-box">
              <Icon name="search" />
              <input
                type="search"
                value={query}
                placeholder={t.progSearchPh}
                aria-label={t.progSearchPh}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <span className="prog-count">
              {lang === "ar"
                ? `عرض ${shown} ${t.progCountOf} ${content.PROGRAMMES.length} ${t.progCountAll}`
                : `Showing ${shown} ${t.progCountOf} ${content.PROGRAMMES.length} ${t.progCountAll}`}
            </span>
          </div>
          <div className="prog-grid">
            {programmes.map(({ item, index, name, match }) => (
              <article className="prog-card" key={item.en} style={{ display: match ? "flex" : "none" }}>
                <span className="pn">{pad(index + 1)}</span>
                <div>
                  <h3>{name}</h3>
                  <p>{item.tag[lang]}</p>
                </div>
              </article>
            ))}
          </div>
          <div className={shown === 0 ? "prog-empty show" : "prog-empty"}>{t.progEmpty}</div>
        </div>
      </section>

      <section className="sec sec-alt" id="sectors">
        <div className="wrap">
          <div className="sec-head reveal">
            <span className="kicker">{t.secKicker}</span>
            <h2 className="sec-title">{t.secTitle}</h2>
            <p className="sec-lead">{t.secLead}</p>
          </div>
          <div className="sector-grid">
            {content.SECTORS.map((sector, index) => (
              <article className={index ? `sector reveal d${Math.min(index, 3)}` : "sector reveal"} key={sector.en.t}>
                <div className="si">
                  <Icon name={sector.icon} />
                </div>
                <h3>{sector[lang].t}</h3>
                <p>{sector[lang].p}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" id="about">
        <div className="wrap">
          <div className="sec-head reveal">
            <span className="kicker">{t.abKicker}</span>
            <h2 className="sec-title">{t.abTitle}</h2>
            <p className="sec-lead">{t.abLead}</p>
          </div>
          <div className="vm-grid">
            <article className="vm-card reveal pattern-bg">
              <div className="vn">01</div>
              <h3>{t.abVisionT}</h3>
              <p>{t.abVisionP}</p>
            </article>
            <article className="vm-card light reveal d1">
              <div className="vn">02</div>
              <h3>{t.abMissionT}</h3>
              <p>{t.abMissionP}</p>
            </article>
          </div>
          <h3 className="sub-h reveal">{t.abValuesT}</h3>
          <p className="sub-lead reveal">{t.abValuesLead}</p>
          <div className="val-grid">
            {content.VALUES.map((value, index) => (
              <article className="val reveal" key={value.en.t}>
                <span className="vn2">{pad(index + 1)}</span>
                <div>
                  <h3>{value[lang].t}</h3>
                  <p>{value[lang].p}</p>
                </div>
              </article>
            ))}
          </div>
          <h3 className="sub-h reveal">{t.abPrinT}</h3>
          <p className="sub-lead reveal">{t.abPrinLead}</p>
          <div className="prin-row reveal">
            {content.PRINCIPLES.map((item, index) => (
              <span className="prin" key={item.en}>
                <span className="pn3">{pad(index + 1)}</span>
                {item[lang]}
              </span>
            ))}
          </div>
          <div className="philo reveal">
            <img src="/design/philosophy.jpg" alt="" />
            <div>
              <blockquote>
                <span>{t.abPhiloQ1}</span> <em>{t.abPhiloQ2}</em>
              </blockquote>
              <p>{t.abPhiloP}</p>
            </div>
          </div>
          <h3 className="sub-h reveal">{t.abTeamT}</h3>
          <p className="sub-lead reveal">{t.abTeamLead}</p>
          <div className="team-list reveal">
            {content.TEAM.map((item) => (
              <div className="team-item" key={item.en}>
                <Icon name="check" />
                <span>{item[lang]}</span>
              </div>
            ))}
          </div>
          <div className="verse pattern-bg reveal">
            <div className="vq">﴿ يَرْفَعِ اللَّهُ الَّذِينَ آمَنُوا مِنكُمْ وَالَّذِينَ أُوتُوا الْعِلْمَ دَرَجَاتٍ ﴾</div>
            <div className="vs">{t.abVerseSrc}</div>
          </div>
        </div>
      </section>

      <section className="sec sec-alt" id="blog">
        <div className="wrap">
          <div className="sec-head reveal">
            <span className="kicker">{t.blogKicker}</span>
            <h2 className="sec-title">{t.blogTitle}</h2>
            <p className="sec-lead">{t.blogLead}</p>
          </div>
          <div className="blog-filters reveal" role="tablist" aria-label="Blog filters">
            {content.BLOG_FILTERS.map((filter) => (
              <button
                key={filter.key}
                type="button"
                className={blogCat === filter.key ? "bfilter on" : "bfilter"}
                role="tab"
                aria-selected={blogCat === filter.key}
                onClick={() => setBlogCat(filter.key)}
              >
                {filter[lang]}
              </button>
            ))}
          </div>
          <div className="blog-grid">
            {posts.length ? (
              posts.map((post) => {
                const copy = post[lang];
                const href = postHref[post.cat];
                const body = (
                  <>
                    <div className="pimg">
                      <img src={post.img} alt="" />
                    </div>
                    <div className="pbody">
                      <span className="ptag">{copy.tag}</span>
                      <h3>{copy.t}</h3>
                      <p>{copy.p}</p>
                      <div className="pmeta">
                        <span className="who">
                          <span className="av">TN</span>
                          {t.blogBy}
                        </span>
                        <span>·</span>
                        <span>{copy.meta}</span>
                      </div>
                    </div>
                  </>
                );
                return href ? (
                  <Link className={post.featured ? "post featured" : "post"} to={href} key={copy.t}>
                    {body}
                  </Link>
                ) : (
                  <article className={post.featured ? "post featured" : "post"} key={copy.t}>
                    {body}
                  </article>
                );
              })
            ) : (
              <div className="blog-empty show">{t.blogEmpty}</div>
            )}
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="cta-band reveal">
            <img className="bg" src="/design/cta.jpg" alt="" />
            <div className="shade" />
            <div className="cta-in">
              <h2>{t.ctaTitle}</h2>
              <p>{t.ctaText}</p>
              <Link className="btn btn-gold" to="/#contact">
                <span>{t.ctaBtn}</span>
                <Icon name="arrow" className="flip-x" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <ContactBlock />
    </div>
  );
}

function OverviewCard({
  n,
  title,
  text,
  to,
  link,
  delay,
  onClick,
}: {
  n: string;
  title: string;
  text: string;
  to: string;
  link: string;
  delay?: string;
  onClick?: () => void;
}) {
  return (
    <article className={delay ? `num-card reveal ${delay}` : "num-card reveal"}>
      <div className="n">{n}</div>
      <h3>{title}</h3>
      <p>{text}</p>
      <Link className="card-link" to={to} onClick={onClick}>
        <span>{link}</span>
        <Icon name="arrow" className="flip-x" />
      </Link>
    </article>
  );
}

function ServiceTab({
  kind,
  current,
  label,
  icon,
  onPick,
}: {
  kind: ServiceKind;
  current: ServiceKind;
  label: string;
  icon: string;
  onPick: (kind: ServiceKind) => void;
}) {
  const on = kind === current;
  return (
    <button className={on ? "svc-tab on" : "svc-tab"} type="button" role="tab" aria-selected={on} onClick={() => onPick(kind)}>
      <Icon name={icon} />
      <span>{label}</span>
    </button>
  );
}

function ServicePane({
  kind,
  current,
  image,
  title,
  caption,
  groups,
  lang,
}: {
  kind: ServiceKind;
  current: ServiceKind;
  image: string;
  title: string;
  caption: string;
  groups: (typeof import("../../design/content.json"))["SERVICES"]["training"];
  lang: "ar" | "en";
}) {
  return (
    <div className={kind === current ? "svc-pane on" : "svc-pane"} id={`pane-${kind}`}>
      <div className="svc-layout">
        <div className="svc-photo reveal">
          <img src={image} alt="" />
          <div className="cap">
            <b>{title}</b>
            <span>{caption}</span>
          </div>
        </div>
        <div className="svc-groups">
          {groups.map((group) => (
            <article className="svc-group reveal" key={group.en.t}>
              <h3>
                <span className="gi">
                  <Icon name={group.icon} />
                </span>
                {group[lang].t}
              </h3>
              <ul>
                {group[lang].items.map((item) => (
                  <li key={item}>
                    <Icon name="check" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

function ContactBlock() {
  const { lang, t } = useDesign();
  const brand = useBrand();
  const { state, patch } = useAdmin();
  const sec = state.settings.security;
  const started = useRef(Date.now());
  const [msg, setMsg] = useState<"ok" | "bad" | "">("");
  const [note, setNote] = useState("");
  const rawWa = brand.social.whatsapp || brand.ksa.whatsapp;
  const whatsapp = /x/i.test(rawWa) ? "" : waLink(rawWa);
  const offices = [
    { flag: "KSA", title: t.ctKsaT, office: brand.ksa },
    { flag: "EG", title: t.ctEgT, office: brand.egypt },
  ].filter((item) => item.office.enabled);
  const placeholder = offices.some((item) => {
    const address = lang === "ar" ? item.office.addressAr : item.office.addressEn;
    return address.includes("[") || address.includes("يُستبدل");
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    let ok = true;
    form.querySelectorAll<HTMLElement>("[data-req]").forEach((field) => {
      const input = field.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea");
      if (!input) return;
      let bad = !input.value.trim();
      if (!bad && input.id === "fEmail" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) bad = true;
      if (!bad && input.id === "fCaptcha" && input.value.trim() !== "6") bad = true;
      field.classList.toggle("invalid", bad);
      if (bad) ok = false;
    });
    if (!ok) {
      setMsg("bad");
      setNote(t.fmBad);
      return;
    }
    const data = new FormData(form);
    if (sec.honeypot && String(data.get("company_url") ?? "")) {
      patch((st) => {
        pushSecurityEvent(st, "form-block", "honeypot");
        return st;
      });
      setMsg("ok");
      setNote(lang === "ar" ? "شكرًا لك — تم استلام الطلب." : "Thank you — your request was received.");
      form.reset();
      return;
    }
    if (sec.minSubmitSeconds > 0 && Date.now() - started.current < sec.minSubmitSeconds * 1000) {
      setMsg("bad");
      setNote(lang === "ar" ? "انتظر لحظة ثم أعد الإرسال." : "Please wait a moment and try again.");
      return;
    }
    const message = String(data.get("need") ?? "");
    if (hasBlockedWord(message, sec.blockedWords)) {
      patch((st) => {
        pushSecurityEvent(st, "form-block", "blocked-word");
        return st;
      });
      setMsg("bad");
      setNote(lang === "ar" ? "الرسالة تحتوي عبارة غير مسموحة." : "The message contains a blocked phrase.");
      return;
    }
    if (overHourLimit(hourCount("form") + 1, sec.maxFormPerHour)) {
      patch((st) => {
        pushSecurityEvent(st, "rate", "form");
        return st;
      });
      setMsg("bad");
      setNote(lang === "ar" ? "تجاوزت حد الإرسال لهذه الساعة." : "Form limit for this hour was reached.");
      return;
    }
    bumpHourCount("form");
    const body = [
      `${t.fmName}: ${data.get("name")}`,
      `${t.fmOrg}: ${data.get("org")}`,
      `${t.fmEmail}: ${data.get("email")}`,
      `${t.fmPhone}: ${data.get("phone")}`,
      `${t.fmMarket}: ${data.get("market")}`,
      `${t.fmType}: ${data.get("type")}`,
      "",
      message,
    ].join("\n");
    const subject = encodeURIComponent(lang === "ar" ? `طلب تعاون — ${brand.shortAr}` : `${brand.shortEn} collaboration request`);
    setMsg("ok");
    setNote(lang === "ar" ? "شكرًا لك — تم تجهيز طلبك في بريدك لإرساله إلى فريق تنوير." : "Thank you — your request is ready in your mail app.");
    form.reset();
    window.location.href = `mailto:${brand.formEmail || "info@tctraining.co"}?subject=${subject}&body=${encodeURIComponent(body)}`;
  }

  return (
    <section className="sec sec-alt" id="contact" style={{ paddingTop: 20 }}>
      <div className="wrap">
        <div className="sec-head reveal">
          <span className="kicker">{t.ctKicker}</span>
          <h2 className="sec-title">{t.ctTitle}</h2>
          <p className="sec-lead">{t.ctLead}</p>
        </div>
        <div className="contact-grid">
          <div className="c-cards reveal">
            {placeholder ? (
              <div className="placeholder-note">
                <Icon name="alert" />
                <span>{t.ctNote}</span>
              </div>
            ) : null}
            {offices.map((item) => {
              const address = lang === "ar" ? item.office.addressAr : item.office.addressEn;
              return (
                <article className="c-card" key={item.flag}>
                  <h3>
                    <span className="flag">{item.flag}</span>
                    <span>{item.title}</span>
                  </h3>
                  <div className="c-row">
                    <Icon name="pin" />
                    <b>{t.ctAddr}</b>
                    <span className="rtl-txt">{address}</span>
                  </div>
                  <div className="c-row">
                    <Icon name="phone" />
                    <b>{t.ctPhone}</b>
                    <span dir="ltr">{item.office.phone}</span>
                  </div>
                  {item.office.fax ? (
                    <div className="c-row">
                      <Icon name="phone" />
                      <b>{lang === "ar" ? "الفاكس" : "Fax"}</b>
                      <span dir="ltr">{item.office.fax}</span>
                    </div>
                  ) : null}
                  <div className="c-row">
                    <Icon name="mail" />
                    <b>{t.ctEmail}</b>
                    <span dir="ltr">{item.office.email}</span>
                  </div>
                </article>
              );
            })}
            <div className="hours-card">
              <Icon name="clock" />
              <div>
                <b>{t.ctHoursT}</b>
                <span>{lang === "ar" ? brand.hoursAr || t.ctHours : brand.hoursEn || t.ctHours}</span>
              </div>
            </div>
            <a
              className="wa-btn"
              href={whatsapp || "#fName"}
              target={whatsapp ? "_blank" : undefined}
              rel={whatsapp ? "noreferrer" : undefined}
              onClick={(event) => {
                if (whatsapp) return;
                event.preventDefault();
                document.getElementById("fName")?.focus();
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.65-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.1 3.2 5.1 4.49.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2-1.42.25-.7.25-1.29.18-1.42-.07-.13-.27-.2-.57-.35ZM12.04 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.83 9.83 0 0 1 9.88 9.89c0 5.45-4.44 9.88-9.89 9.88Zm8.42-18.3A11.82 11.82 0 0 0 12.04 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.16-3.48-8.41Z"
                />
              </svg>
              <span>{t.ctWa}</span>
            </a>
          </div>

          <form className="req reveal d1" noValidate onSubmit={onSubmit}>
            <h3>{t.fmTitle}</h3>
            <p className="f-lead">{t.fmLead}</p>
            <input className="hp" name="company_url" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <div className="f-grid">
              <Field id="fName" name="name" label={t.fmName} autoComplete="name" error={t.fmErr} />
              <Field id="fOrg" name="org" label={t.fmOrg} autoComplete="organization" error={t.fmErr} />
              <Field id="fEmail" name="email" type="email" label={t.fmEmail} autoComplete="email" error={t.fmErrEmail} ltr />
              <Field id="fPhone" name="phone" type="tel" label={t.fmPhone} autoComplete="tel" error={t.fmErr} ltr />
              <div className="f-field">
                <label htmlFor="fMarket">{t.fmMarket}</label>
                <select id="fMarket" name="market" aria-label={t.fmMarket} defaultValue="ksa">
                  <option value="ksa">{t.fmKsa}</option>
                  <option value="egypt">{t.fmEgypt}</option>
                </select>
              </div>
              <div className="f-field">
                <label htmlFor="fType">{t.fmType}</label>
                <select id="fType" name="type" aria-label={t.fmType} defaultValue="training">
                  <option value="training">{t.fmType1}</option>
                  <option value="consulting">{t.fmType2}</option>
                  <option value="bags">{t.fmType3}</option>
                  <option value="other">{t.fmType4}</option>
                </select>
              </div>
              <div className="f-field full" data-req>
                <label htmlFor="fNeed">{t.fmNeed}</label>
                <textarea id="fNeed" name="need" aria-label={t.fmNeed} onInput={(event) => event.currentTarget.closest("[data-req]")?.classList.remove("invalid")} />
                <span className="err">{t.fmErr}</span>
              </div>
              <div className="f-field full" data-req>
                <label htmlFor="fCaptcha">{t.fmCaptcha}</label>
                <div className="captcha-box">
                  <span className="q">4 + 2 =</span>
                  <input
                    id="fCaptcha"
                    name="captcha"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    aria-label={t.fmCaptcha}
                    onInput={(event) => event.currentTarget.closest("[data-req]")?.classList.remove("invalid")}
                  />
                </div>
                <span className="err">{t.fmErrCaptcha}</span>
              </div>
            </div>
            <button className="btn btn-navy" type="submit" style={{ width: "100%", marginTop: 22 }}>
              <span>{t.fmSubmit}</span>
              <Icon name="send" className="flip-x" />
            </button>
            <div className={msg ? `form-msg ${msg}` : "form-msg"} role="status">
              {msg ? (
                <>
                  <Icon name={msg === "ok" ? "check" : "target"} />
                  <span>{note}</span>
                </>
              ) : null}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

function Field({
  id,
  name,
  label,
  error,
  type = "text",
  autoComplete,
  ltr,
}: {
  id: string;
  name: string;
  label: string;
  error: string;
  type?: string;
  autoComplete?: string;
  ltr?: boolean;
}) {
  return (
    <div className="f-field" data-req>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        aria-label={label}
        dir={ltr ? "ltr" : undefined}
        style={ltr ? { textAlign: "end" } : undefined}
        onInput={(event) => event.currentTarget.closest("[data-req]")?.classList.remove("invalid")}
      />
      <span className="err">{error}</span>
    </div>
  );
}
