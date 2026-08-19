import { useState } from "react";
import { Link } from "react-router-dom";
import { useAdmin } from "../context";
import type { Settings, SiteIdentity, SiteOffice } from "../types";
import { Badge, Btn, Card, Dropzone, Field, Shell, Stat, inputCls } from "../ui";

type Tab = "brand" | "look" | "ksa" | "egypt" | "contact" | "run";

function sync(st: { settings: Settings }) {
  const s = st.settings.site;
  st.settings.siteName = s.brandAr;
  st.settings.description = s.sloganAr;
  st.settings.email = s.formEmail;
  st.settings.phone = s.ksa.phone;
  st.settings.city = s.ksa.cityAr;
}

export function SettingsPage() {
  const { state, patch, pushToast } = useAdmin();
  const s = state.settings.site;
  const [tab, setTab] = useState<Tab>("brand");

  const setSite = (fn: (site: SiteIdentity) => void) =>
    patch((st) => {
      fn(st.settings.site);
      sync(st);
      return st;
    });

  const setOffice = (key: "ksa" | "egypt", fn: (o: SiteOffice) => void) =>
    setSite((site) => fn(site[key]));

  return (
    <Shell
      title="إعدادات الموقع"
      subtitle="التحكم الكامل في الهوية، الألوان، المكاتب، التواصل، وتشغيل الموقع العام"
      actions={
        <div className="flex flex-wrap gap-2">
          <Link to="/" className="rounded-xl border border-navy/15 bg-white px-4 py-2 text-sm font-semibold text-navy">
            عرض الموقع
          </Link>
          <Btn onClick={() => pushToast({ title: "حُفظت كل إعدادات الموقع", type: "success" })}>حفظ</Btn>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="الاسم المختصر" value={s.shortAr} />
        <Stat label="المدينة" value={s.ksa.cityAr} />
        <Stat label="البريد" value={s.formEmail} />
        <Stat label="مكتب مصر" value={s.egypt.enabled ? "ظاهر" : "مخفي"} />
      </div>

      <Card className="flex flex-wrap gap-2">
        {(
          [
            ["brand", "الهوية"],
            ["look", "المظهر"],
            ["ksa", "مكتب السعودية"],
            ["egypt", "مكتب مصر"],
            ["contact", "التواصل"],
            ["run", "التشغيل"],
          ] as const
        ).map(([k, l]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${tab === k ? "bg-navy text-white" : "bg-cream text-navy"}`}
          >
            {l}
          </button>
        ))}
      </Card>

      {tab === "brand" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="space-y-4">
            <h2 className="font-bold text-navy">العربية</h2>
            <Field label="الاسم الكامل">
              <input className={inputCls} value={s.brandAr} onChange={(e) => setSite((x) => (x.brandAr = e.target.value))} />
            </Field>
            <Field label="الاسم المختصر">
              <input className={inputCls} value={s.shortAr} onChange={(e) => setSite((x) => (x.shortAr = e.target.value))} />
            </Field>
            <Field label="السطر تحت الشعار">
              <input className={inputCls} value={s.lineAr} onChange={(e) => setSite((x) => (x.lineAr = e.target.value))} />
            </Field>
            <Field label="الشعار">
              <input className={inputCls} value={s.sloganAr} onChange={(e) => setSite((x) => (x.sloganAr = e.target.value))} />
            </Field>
            <Field label="سطر الشريك">
              <textarea className={inputCls + " min-h-20"} value={s.partnerLineAr} onChange={(e) => setSite((x) => (x.partnerLineAr = e.target.value))} />
            </Field>
            <Field label="معهد الاستشارات">
              <input className={inputCls} value={s.instituteAr} onChange={(e) => setSite((x) => (x.instituteAr = e.target.value))} />
            </Field>
            <Field label="إخلاء قانوني في التذييل">
              <textarea className={inputCls + " min-h-16"} value={s.footerLegalAr} onChange={(e) => setSite((x) => (x.footerLegalAr = e.target.value))} />
            </Field>
            <Field label="عبارة الحقوق">
              <input className={inputCls} value={s.rightsAr} onChange={(e) => setSite((x) => (x.rightsAr = e.target.value))} />
            </Field>
          </Card>
          <Card className="space-y-4">
            <h2 className="font-bold text-navy">English</h2>
            <Field label="Full name">
              <input className={inputCls} value={s.brandEn} onChange={(e) => setSite((x) => (x.brandEn = e.target.value))} />
            </Field>
            <Field label="Short name">
              <input className={inputCls} value={s.shortEn} onChange={(e) => setSite((x) => (x.shortEn = e.target.value))} />
            </Field>
            <Field label="Line under logo">
              <input className={inputCls} value={s.lineEn} onChange={(e) => setSite((x) => (x.lineEn = e.target.value))} />
            </Field>
            <Field label="Slogan">
              <input className={inputCls} value={s.sloganEn} onChange={(e) => setSite((x) => (x.sloganEn = e.target.value))} />
            </Field>
            <Field label="Partner line">
              <textarea className={inputCls + " min-h-20"} value={s.partnerLineEn} onChange={(e) => setSite((x) => (x.partnerLineEn = e.target.value))} />
            </Field>
            <Field label="Consulting institute">
              <input className={inputCls} value={s.instituteEn} onChange={(e) => setSite((x) => (x.instituteEn = e.target.value))} />
            </Field>
            <Field label="Footer legal note">
              <textarea className={inputCls + " min-h-16"} value={s.footerLegalEn} onChange={(e) => setSite((x) => (x.footerLegalEn = e.target.value))} />
            </Field>
            <Field label="Rights line">
              <input className={inputCls} value={s.rightsEn} onChange={(e) => setSite((x) => (x.rightsEn = e.target.value))} />
            </Field>
          </Card>
        </div>
      ) : null}

      {tab === "look" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="space-y-4">
            <h2 className="font-bold text-navy">الشعار والألوان</h2>
            <Field label="مسار الشعار">
              <input className={inputCls} value={s.logo} onChange={(e) => setSite((x) => (x.logo = e.target.value))} />
            </Field>
            <Dropzone
              label="أو ارفع شعارًا جديدًا"
              onFiles={(files) => {
                const f = files[0];
                if (!f) return;
                const r = new FileReader();
                r.onload = () => setSite((x) => (x.logo = String(r.result)));
                r.readAsDataURL(f);
              }}
            />
            <div className="grid grid-cols-3 gap-3">
              {(
                [
                  ["navy", "كحلي"],
                  ["gold", "ذهبي"],
                  ["cream", "كريمي"],
                ] as const
              ).map(([k, l]) => (
                <Field key={k} label={l}>
                  <input
                    type="color"
                    className="h-12 w-full cursor-pointer rounded-xl border border-navy/10"
                    value={s.colors[k]}
                    onChange={(e) => setSite((x) => (x.colors[k] = e.target.value))}
                  />
                  <input className={inputCls + " mt-1"} value={s.colors[k]} onChange={(e) => setSite((x) => (x.colors[k] = e.target.value))} />
                </Field>
              ))}
            </div>
            <Btn
              variant="ghost"
              onClick={() => setSite((x) => (x.colors = { navy: "#12243c", gold: "#c4a056", cream: "#f6f1e6" }))}
            >
              إعادة الألوان الأصلية
            </Btn>
          </Card>
          <Card>
            <p className="mb-3 text-sm font-semibold text-navy">معاينة الهوية</p>
            <div className="flex items-center gap-3 rounded-2xl p-4" style={{ background: s.colors.navy, color: s.colors.cream }}>
              <img src={s.logo} alt="" className="h-14 w-14 rounded-xl bg-white object-contain p-1" />
              <div>
                <p className="font-bold">{s.shortAr}</p>
                <p className="text-sm" style={{ color: s.colors.gold }}>
                  {s.lineAr}
                </p>
                <p className="mt-1 text-xs opacity-80">{s.sloganAr}</p>
              </div>
            </div>
          </Card>
        </div>
      ) : null}

      {tab === "ksa" || tab === "egypt" ? (
        <OfficeForm
          title={tab === "ksa" ? "المملكة العربية السعودية" : "جمهورية مصر العربية"}
          office={tab === "ksa" ? s.ksa : s.egypt}
          onChange={(fn) => setOffice(tab, fn)}
        />
      ) : null}

      {tab === "contact" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="space-y-4">
            <h2 className="font-bold text-navy">نماذج وتواصل</h2>
            <Field label="بريد النموذج العام">
              <input className={inputCls} value={s.formEmail} onChange={(e) => setSite((x) => (x.formEmail = e.target.value))} />
            </Field>
            <Field label="ساعات العمل (عربي)">
              <input className={inputCls} value={s.hoursAr} onChange={(e) => setSite((x) => (x.hoursAr = e.target.value))} />
            </Field>
            <Field label="ساعات العمل (إنجليزي)">
              <input className={inputCls} value={s.hoursEn} onChange={(e) => setSite((x) => (x.hoursEn = e.target.value))} />
            </Field>
            <Field label="رابط خريطة الرياض">
              <input className={inputCls} value={s.mapKsa} onChange={(e) => setSite((x) => (x.mapKsa = e.target.value))} />
            </Field>
            <Field label="رابط خريطة القاهرة">
              <input className={inputCls} value={s.mapEg} onChange={(e) => setSite((x) => (x.mapEg = e.target.value))} />
            </Field>
          </Card>
          <Card className="space-y-4">
            <h2 className="font-bold text-navy">حسابات التواصل</h2>
            {(
              [
                ["twitter", "X / تويتر"],
                ["linkedin", "لينكدإن"],
                ["instagram", "إنستغرام"],
                ["youtube", "يوتيوب"],
                ["whatsapp", "واتساب (بدون +)"],
              ] as const
            ).map(([k, l]) => (
              <Field key={k} label={l}>
                <input className={inputCls} value={s.social[k]} onChange={(e) => setSite((x) => (x.social[k] = e.target.value))} />
              </Field>
            ))}
          </Card>
        </div>
      ) : null}

      {tab === "run" ? (
        <Card className="space-y-4">
          <h2 className="font-bold text-navy">تشغيل الموقع العام</h2>
          <Field label="رابط الموقع">
            <input
              className={inputCls}
              value={state.settings.siteUrl}
              onChange={(e) =>
                patch((st) => {
                  st.settings.siteUrl = e.target.value;
                  return st;
                })
              }
            />
          </Field>
          <Field label="اللغة الافتراضية">
            <select
              className={inputCls}
              value={s.defaultLang}
              onChange={(e) => setSite((x) => (x.defaultLang = e.target.value as "ar" | "en"))}
            >
              <option value="ar">العربية</option>
              <option value="en">English</option>
            </select>
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={s.showLangSwitch} onChange={(e) => setSite((x) => (x.showLangSwitch = e.target.checked))} />
            إظهار تبديل ع / EN في الرأس
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={state.settings.seo.indexable}
              onChange={(e) =>
                patch((st) => {
                  st.settings.seo.indexable = e.target.checked;
                  return st;
                })
              }
            />
            السماح بفهرسة محركات البحث
          </label>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link to="/admin/seo" className="rounded-xl bg-cream px-3 py-2 text-sm font-semibold text-navy">
              السيو
            </Link>
            <Link to="/admin/security" className="rounded-xl bg-cream px-3 py-2 text-sm font-semibold text-navy">
              الحماية
            </Link>
            <Link to="/admin/cloudflare" className="rounded-xl bg-cream px-3 py-2 text-sm font-semibold text-navy">
              Cloudflare
            </Link>
            <Link to="/admin/menus" className="rounded-xl bg-cream px-3 py-2 text-sm font-semibold text-navy">
              القوائم
            </Link>
          </div>
          <p className="text-xs text-muted">التغييرات تُحفظ في المتصفح وتظهر فورًا على الموقع العام بعد التحديث.</p>
        </Card>
      ) : null}
    </Shell>
  );
}

function OfficeForm({
  title,
  office,
  onChange,
}: {
  title: string;
  office: SiteOffice;
  onChange: (fn: (o: SiteOffice) => void) => void;
}) {
  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-navy">{title}</h2>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={office.enabled} onChange={(e) => onChange((o) => (o.enabled = e.target.checked))} />
          إظهار المكتب في الموقع
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="الاسم القانوني عربي">
          <input className={inputCls} value={office.legalNameAr} onChange={(e) => onChange((o) => (o.legalNameAr = e.target.value))} />
        </Field>
        <Field label="Legal name">
          <input className={inputCls} value={office.legalNameEn} onChange={(e) => onChange((o) => (o.legalNameEn = e.target.value))} />
        </Field>
        <Field label="السجل التجاري">
          <input className={inputCls} value={office.cr} onChange={(e) => onChange((o) => (o.cr = e.target.value))} />
        </Field>
        <Field label="ترخيص التدريب">
          <input className={inputCls} value={office.license} onChange={(e) => onChange((o) => (o.license = e.target.value))} />
        </Field>
        <Field label="المدينة عربي">
          <input className={inputCls} value={office.cityAr} onChange={(e) => onChange((o) => (o.cityAr = e.target.value))} />
        </Field>
        <Field label="City">
          <input className={inputCls} value={office.cityEn} onChange={(e) => onChange((o) => (o.cityEn = e.target.value))} />
        </Field>
        <Field label="العنوان عربي">
          <textarea className={inputCls + " min-h-20"} value={office.addressAr} onChange={(e) => onChange((o) => (o.addressAr = e.target.value))} />
        </Field>
        <Field label="Address">
          <textarea className={inputCls + " min-h-20"} value={office.addressEn} onChange={(e) => onChange((o) => (o.addressEn = e.target.value))} />
        </Field>
        <Field label="الهاتف">
          <input className={inputCls} value={office.phone} onChange={(e) => onChange((o) => (o.phone = e.target.value))} />
        </Field>
        <Field label="واتساب (بدون +)">
          <input className={inputCls} value={office.whatsapp} onChange={(e) => onChange((o) => (o.whatsapp = e.target.value))} />
        </Field>
        <Field label="البريد">
          <input className={inputCls} value={office.email} onChange={(e) => onChange((o) => (o.email = e.target.value))} />
        </Field>
      </div>
      <Badge tone={office.enabled ? "green" : "muted"}>{office.enabled ? "ظاهر للزوار" : "مخفي"}</Badge>
    </Card>
  );
}
