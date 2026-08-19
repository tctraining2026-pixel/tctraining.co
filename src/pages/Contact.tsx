import { useCallback, useRef, useState, type FormEvent } from "react";
import { useBrand, waLink } from "../admin/brand";
import { MathCaptcha } from "../admin/Captcha";
import { useAdmin } from "../admin/context";
import { bumpHourCount, hasBlockedWord, hourCount, overHourLimit, pushSecurityEvent } from "../admin/security";
import { PageHero } from "../components/PageHero";
import { useSite } from "../context/SiteContext";

export function Contact() {
  const { lang, c } = useSite();
  const brand = useBrand();
  const { state, patch } = useAdmin();
  const sec = state.settings.security;
  const started = useRef(Date.now());
  const [sent, setSent] = useState(false);
  const [formErr, setFormErr] = useState("");
  const [captchaOk, setCaptchaOk] = useState(!sec.captcha);
  const [captchaKey, setCaptchaKey] = useState(0);
  const onCaptcha = useCallback((ok: boolean) => setCaptchaOk(ok), []);
  const hours = lang === "ar" ? brand.hoursAr : brand.hoursEn;
  const offices = (["ksa", "egypt"] as const)
    .filter((id) => brand[id].enabled)
    .map((id) => ({
      id,
      title: id === "ksa" ? c.countryKsa : c.countryEg,
      office: brand[id],
      map: id === "ksa" ? brand.mapKsa : brand.mapEg,
    }));

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (sec.honeypot && String(data.get("company_url") ?? "")) {
      patch((st) => {
        pushSecurityEvent(st, "form-block", "honeypot");
        return st;
      });
      setSent(true);
      return;
    }
    if (sec.minSubmitSeconds > 0 && Date.now() - started.current < sec.minSubmitSeconds * 1000) {
      setFormErr(lang === "ar" ? "انتظر لحظة ثم أعد الإرسال." : "Please wait a moment and try again.");
      return;
    }
    if (sec.captcha && !captchaOk) {
      setFormErr(lang === "ar" ? "أكمل التحقق البشري أولاً." : "Complete the human check first.");
      return;
    }
    const message = String(data.get("message") ?? "");
    if (hasBlockedWord(message, sec.blockedWords)) {
      patch((st) => {
        pushSecurityEvent(st, "form-block", "blocked-word");
        return st;
      });
      setFormErr(lang === "ar" ? "الرسالة تحتوي عبارة غير مسموحة." : "The message contains a blocked phrase.");
      return;
    }
    if (overHourLimit(hourCount("form") + 1, sec.maxFormPerHour)) {
      patch((st) => {
        pushSecurityEvent(st, "rate", "form");
        return st;
      });
      setFormErr(lang === "ar" ? "تجاوزت حد الإرسال لهذه الساعة." : "Form limit for this hour was reached.");
      return;
    }
    bumpHourCount("form");
    const body = [
      `${c.form.name}: ${data.get("name")}`,
      `${c.form.org}: ${data.get("org")}`,
      `${c.form.email}: ${data.get("email")}`,
      `${c.form.phone}: ${data.get("phone")}`,
      `${c.form.country}: ${data.get("market")}`,
      `${c.form.service}: ${data.get("service")}`,
      "",
      String(data.get("message") ?? ""),
    ].join("\n");
    const subject = encodeURIComponent(
      lang === "ar" ? `طلب تعاون — ${brand.shortAr}` : `${brand.shortEn} collaboration request`,
    );
    window.location.href = `mailto:${brand.formEmail}?subject=${subject}&body=${encodeURIComponent(body)}`;
    setFormErr("");
    setCaptchaKey((n) => n + 1);
    setSent(true);
  }

  return (
    <div>
      <PageHero title={c.contactTitle} lead={c.contactLead} />
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={onSubmit} className="relative grid gap-4 border border-navy/10 bg-paper p-6">
          <label className="grid gap-1 text-sm">
            {c.form.name}
            <input required name="name" className="border border-navy/15 bg-cream/40 px-3 py-2" />
          </label>
          <label className="grid gap-1 text-sm">
            {c.form.org}
            <input required name="org" className="border border-navy/15 bg-cream/40 px-3 py-2" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1 text-sm">
              {c.form.email}
              <input required type="email" name="email" className="border border-navy/15 bg-cream/40 px-3 py-2" />
            </label>
            <label className="grid gap-1 text-sm">
              {c.form.phone}
              <input name="phone" className="border border-navy/15 bg-cream/40 px-3 py-2" />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1 text-sm">
              {c.form.country}
              <select name="market" className="border border-navy/15 bg-cream/40 px-3 py-2">
                {brand.ksa.enabled ? <option value="ksa">{c.countryKsa}</option> : null}
                {brand.egypt.enabled ? <option value="egypt">{c.countryEg}</option> : null}
              </select>
            </label>
            <label className="grid gap-1 text-sm">
              {c.form.service}
              <select name="service" className="border border-navy/15 bg-cream/40 px-3 py-2">
                {c.form.services.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="grid gap-1 text-sm">
            {c.form.message}
            <textarea required name="message" rows={5} className="border border-navy/15 bg-cream/40 px-3 py-2" />
          </label>
          {sec.honeypot ? (
            <input
              name="company_url"
              tabIndex={-1}
              autoComplete="off"
              className="absolute -left-[9999px] h-0 w-0 opacity-0"
              aria-hidden
            />
          ) : null}
          {sec.captcha ? <MathCaptcha resetKey={captchaKey} onValid={onCaptcha} /> : null}
          {formErr ? <p className="text-sm text-red-700">{formErr}</p> : null}
          <button type="submit" className="mt-2 bg-navy px-5 py-3 text-sm font-semibold text-cream">
            {c.form.send}
          </button>
          {sent && <p className="text-sm text-gold-dark">{c.form.sent}</p>}
        </form>

        <div className="space-y-4">
          {hours ? (
            <p className="border border-navy/10 bg-paper px-6 py-4 text-sm text-muted">
              {lang === "ar" ? "ساعات العمل" : "Working hours"}: {hours}
            </p>
          ) : null}
          {offices.map(({ id, title, office, map }) => {
            const chat = waLink(office.whatsapp);
            return (
              <article key={id} className="bg-cream p-6">
                <h2 className="text-xl font-bold text-navy">{title}</h2>
                <p className="mt-1 text-sm font-semibold text-gold">
                  {lang === "ar" ? office.legalNameAr : office.legalNameEn}
                </p>
                <p className="mt-2 text-sm leading-7 text-muted">
                  {lang === "ar" ? office.addressAr : office.addressEn}
                </p>
                <p className="mt-2 text-sm">{office.phone}</p>
                <p className="text-sm">{office.email}</p>
                <p className="mt-2 text-xs text-muted">
                  {lang === "ar" ? "السجل التجاري" : "CR"}: {office.cr}
                </p>
                <p className="text-xs text-muted">
                  {lang === "ar" ? "ترخيص التدريب" : "Training license"}: {office.license}
                </p>
                {chat ? (
                  <a className="mt-3 inline-block text-sm font-semibold text-navy underline" href={chat}>
                    WhatsApp
                  </a>
                ) : null}
                {map ? (
                  map.includes("embed") ? (
                    <iframe title={title} src={map} className="mt-4 h-40 w-full border-0" />
                  ) : (
                    <a
                      className="mt-3 ms-4 inline-block text-sm font-semibold text-navy underline"
                      href={map}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {lang === "ar" ? "الخريطة" : "Map"}
                    </a>
                  )
                ) : null}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
