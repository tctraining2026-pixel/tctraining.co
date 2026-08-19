import { useState } from "react";
import { Link } from "react-router-dom";
import { useAdmin } from "../context";
import type { SecuritySettings } from "../types";
import { Badge, Btn, Card, Field, Shell, Stat, inputCls } from "../ui";

type Tab = "overview" | "access" | "limits" | "forms" | "admin" | "browser" | "lists" | "log";

function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <label className="flex items-start gap-3 rounded-xl bg-cream/60 px-3 py-3 text-sm">
      <input
        type="checkbox"
        className="mt-0.5"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>
        <span className="block font-medium text-navy">{label}</span>
        {hint ? <span className="mt-0.5 block text-xs text-muted">{hint}</span> : null}
      </span>
    </label>
  );
}

function ListEditor({
  items,
  onChange,
  placeholder,
}: {
  items: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
}) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (!v || items.includes(v)) return;
    onChange([...items, v]);
    setDraft("");
  };
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          className={inputCls}
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <Btn onClick={add}>إضافة</Btn>
      </div>
      {items.length ? (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item} className="flex items-center justify-between rounded-xl bg-cream px-3 py-2 text-sm">
              <span className="font-mono text-navy">{item}</span>
              <button type="button" className="text-xs text-red-700" onClick={() => onChange(items.filter((x) => x !== item))}>
                حذف
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-muted">القائمة فارغة.</p>
      )}
    </div>
  );
}

export function SecurityPage() {
  const { state, patch, pushToast } = useAdmin();
  const s = state.settings.security;
  const [tab, setTab] = useState<Tab>("overview");

  const setSec = (fn: (sec: SecuritySettings) => void) =>
    patch((st) => {
      fn(st.settings.security);
      return st;
    });

  const fails = s.events.filter((e) => e.type === "login-fail" || e.type === "lock").length;
  const locks = s.events.filter((e) => e.type === "lock").length;
  const score = [
    !s.allowRegister,
    s.captcha,
    s.honeypot,
    s.blockIframe,
    s.maxLoginAttempts > 0,
    s.sessionMinutes > 0,
    s.requireStrongPassword,
    !s.maintenance,
  ].filter(Boolean).length;

  return (
    <Shell
      title="الحماية"
      subtitle="كل طبقات الحماية في مكان واحد: الوصول، الحدود، النماذج، لوحة التحكم، والمتصفح"
      actions={
        <Btn onClick={() => pushToast({ title: "حُفظت إعدادات الحماية", type: "success" })}>حفظ</Btn>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="مستوى التشديد" value={`${score}/8`} hint={score >= 6 ? "متين" : "يحتاج تفعيل طبقات"} />
        <Stat label="الصيانة" value={s.maintenance ? (s.lockPublic ? "إغلاق كامل" : "شريط تنبيه") : "متوقفة"} />
        <Stat label="فشل الدخول" value={fails} hint={`${locks} قفل مسجّل`} />
        <Stat label="التسجيل العام" value={s.allowRegister ? "مفتوح" : "مغلق"} />
      </div>

      <Card className="flex flex-wrap gap-2">
        {(
          [
            ["overview", "نظرة"],
            ["access", "الوصول"],
            ["limits", "الحدود"],
            ["forms", "النماذج"],
            ["admin", "لوحة التحكم"],
            ["browser", "المتصفح"],
            ["lists", "القوائم"],
            ["log", "السجل"],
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

      {tab === "overview" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <h2 className="mb-3 font-bold text-navy">الطبقات النشطة</h2>
            <ul className="space-y-2 text-sm">
              {(
                [
                  ["وضع الصيانة", s.maintenance],
                  ["إغلاق الموقع للزوار", s.lockPublic],
                  ["تحقق بشري للنماذج", s.captcha],
                  ["حقل وهمي ضد الروبوت", s.honeypot],
                  ["تحقق عند دخول اللوحة", s.captchaOnLogin],
                  ["إغلاق التسجيل العام", !s.allowRegister],
                  ["سياسة كلمة مرور قوية", s.requireStrongPassword],
                  ["منع التضمين في إطار", s.blockIframe],
                  ["فرض HTTPS", s.forceHttps],
                  ["إخفاء تلميح الحساب التجريبي", s.hideDemoHint],
                ] as const
              ).map(([label, on]) => (
                <li key={label} className="flex items-center justify-between">
                  <span>{label}</span>
                  <Badge tone={on ? "green" : "muted"}>{on ? "مفعّل" : "متوقف"}</Badge>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="space-y-3">
            <h2 className="font-bold text-navy">اختصارات مرتبطة</h2>
            <p className="text-sm text-muted">الحماية هنا تُطبَّق فورًا على الموقع العام وتسجيل الدخول والنماذج.</p>
            <div className="flex flex-wrap gap-2">
              <Link to="/admin/users" className="rounded-xl bg-cream px-3 py-2 text-sm font-semibold text-navy">
                المستخدمون
              </Link>
              <Link to="/admin/roles" className="rounded-xl bg-cream px-3 py-2 text-sm font-semibold text-navy">
                الصلاحيات
              </Link>
              <Link to="/admin/cloudflare" className="rounded-xl bg-cream px-3 py-2 text-sm font-semibold text-navy">
                Cloudflare
              </Link>
              <Link to="/" className="rounded-xl bg-cream px-3 py-2 text-sm font-semibold text-navy">
                عرض الموقع
              </Link>
            </div>
          </Card>
        </div>
      ) : null}

      {tab === "access" ? (
        <Card className="space-y-4">
          <h2 className="font-bold text-navy">وصول الزوار</h2>
          <Toggle
            checked={s.maintenance}
            onChange={(v) => setSec((x) => (x.maintenance = v))}
            label="وضع الصيانة"
            hint="يظهر شريط تنبيه أعلى الموقع العام"
          />
          <Toggle
            checked={s.lockPublic}
            onChange={(v) => setSec((x) => (x.lockPublic = v))}
            label="إغلاق الموقع بالكامل أثناء الصيانة"
            hint="يخفي الصفحات العامة ويبقي لوحة التحكم متاحة"
          />
          <Field label="رسالة الصيانة (عربي)">
            <textarea className={inputCls + " min-h-20"} value={s.maintenanceAr} onChange={(e) => setSec((x) => (x.maintenanceAr = e.target.value))} />
          </Field>
          <Field label="Maintenance message">
            <textarea className={inputCls + " min-h-20"} value={s.maintenanceEn} onChange={(e) => setSec((x) => (x.maintenanceEn = e.target.value))} />
          </Field>
        </Card>
      ) : null}

      {tab === "limits" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="space-y-4">
            <h2 className="font-bold text-navy">حدود الاستخدام</h2>
            <Field label="أقصى زيارات في الساعة لكل جلسة (0 = بلا حد)">
              <input
                type="number"
                min={0}
                className={inputCls}
                value={s.maxVisitsPerHour}
                onChange={(e) => setSec((x) => (x.maxVisitsPerHour = Number(e.target.value)))}
              />
            </Field>
            <Toggle
              checked={s.blockOnVisitLimit}
              onChange={(v) => setSec((x) => (x.blockOnVisitLimit = v))}
              label="حجب الموقع عند تجاوز حد الزيارات"
              hint="بدون هذا يظهر تنبيه فقط"
            />
            <Field label="أقصى إرسال للنماذج في الساعة (0 = بلا حد)">
              <input
                type="number"
                min={0}
                className={inputCls}
                value={s.maxFormPerHour}
                onChange={(e) => setSec((x) => (x.maxFormPerHour = Number(e.target.value)))}
              />
            </Field>
          </Card>
          <Card className="space-y-4">
            <h2 className="font-bold text-navy">قفل الدخول</h2>
            <Field label="محاولات الدخول قبل القفل (0 = بلا قفل)">
              <input
                type="number"
                min={0}
                className={inputCls}
                value={s.maxLoginAttempts}
                onChange={(e) => setSec((x) => (x.maxLoginAttempts = Number(e.target.value)))}
              />
            </Field>
            <Field label="مدة القفل بالدقائق">
              <input
                type="number"
                min={1}
                className={inputCls}
                value={s.lockMinutes}
                onChange={(e) => setSec((x) => (x.lockMinutes = Number(e.target.value)))}
              />
            </Field>
            <Toggle
              checked={s.logFailedLogins}
              onChange={(v) => setSec((x) => (x.logFailedLogins = v))}
              label="تسجيل محاولات الدخول الفاشلة في السجل"
            />
          </Card>
        </div>
      ) : null}

      {tab === "forms" ? (
        <Card className="space-y-4">
          <h2 className="font-bold text-navy">حماية النماذج العامة</h2>
          <Toggle
            checked={s.captcha}
            onChange={(v) => setSec((x) => (x.captcha = v))}
            label="تحقق بشري (مسألة حسابية) في نموذج التواصل"
          />
          <Toggle
            checked={s.honeypot}
            onChange={(v) => setSec((x) => (x.honeypot = v))}
            label="حقل وهمي مخفي ضد الإرسال الآلي"
          />
          <Field label="أقل زمن قبل الإرسال (ثوانٍ)">
            <input
              type="number"
              min={0}
              className={inputCls}
              value={s.minSubmitSeconds}
              onChange={(e) => setSec((x) => (x.minSubmitSeconds = Number(e.target.value)))}
            />
          </Field>
          <p className="text-xs text-muted">الكلمات المحظورة تُدار من تبويب القوائم وتُفحص داخل رسالة التواصل.</p>
        </Card>
      ) : null}

      {tab === "admin" ? (
        <Card className="space-y-4">
          <h2 className="font-bold text-navy">حماية لوحة التحكم</h2>
          <Toggle
            checked={s.allowRegister}
            onChange={(v) => setSec((x) => (x.allowRegister = v))}
            label="السماح بإنشاء حساب من صفحة التسجيل"
            hint="الأفضل إبقاؤه مغلقًا وإضافة المستخدمين من الداخل"
          />
          <Toggle
            checked={s.allowForgot}
            onChange={(v) => setSec((x) => (x.allowForgot = v))}
            label="إظهار استعادة كلمة المرور"
          />
          <Toggle
            checked={s.captchaOnLogin}
            onChange={(v) => setSec((x) => (x.captchaOnLogin = v))}
            label="تحقق بشري عند تسجيل الدخول"
          />
          <Toggle
            checked={s.hideDemoHint}
            onChange={(v) => setSec((x) => (x.hideDemoHint = v))}
            label="إخفاء تلميح الحساب التجريبي من صفحة الدخول"
          />
          <Toggle
            checked={s.requireStrongPassword}
            onChange={(v) => setSec((x) => (x.requireStrongPassword = v))}
            label="فرض كلمة مرور قوية (كبير + صغير + رقم)"
          />
          <Field label="الحد الأدنى لطول كلمة المرور">
            <input
              type="number"
              min={6}
              className={inputCls}
              value={s.minPasswordLength}
              onChange={(e) => setSec((x) => (x.minPasswordLength = Number(e.target.value)))}
            />
          </Field>
          <Field label="انتهاء الجلسة بعد (دقائق — 0 = بلا انتهاء)">
            <input
              type="number"
              min={0}
              className={inputCls}
              value={s.sessionMinutes}
              onChange={(e) => setSec((x) => (x.sessionMinutes = Number(e.target.value)))}
            />
          </Field>
        </Card>
      ) : null}

      {tab === "browser" ? (
        <Card className="space-y-4">
          <h2 className="font-bold text-navy">حماية المتصفح والرؤوس</h2>
          <Toggle
            checked={s.blockIframe}
            onChange={(v) => setSec((x) => (x.blockIframe = v))}
            label="منع عرض الموقع داخل إطار (ضد الاختطاف)"
          />
          <Toggle
            checked={s.noReferrer}
            onChange={(v) => setSec((x) => (x.noReferrer = v))}
            label="عدم إرسال عنوان الصفحة عند مغادرتها"
          />
          <Toggle
            checked={s.forceHttps}
            onChange={(v) => setSec((x) => (x.forceHttps = v))}
            label="فرض HTTPS على النطاق الحقيقي"
            hint="لا يُطبَّق على localhost أثناء التطوير"
          />
          <Toggle
            checked={s.disableRightClick}
            onChange={(v) => setSec((x) => (x.disableRightClick = v))}
            label="تعطيل الزر الأيمن في الموقع العام"
          />
          <Toggle
            checked={s.disableCopy}
            onChange={(v) => setSec((x) => (x.disableCopy = v))}
            label="تعطيل النسخ في الموقع العام"
          />
          <Toggle
            checked={s.disableSelect}
            onChange={(v) => setSec((x) => (x.disableSelect = v))}
            label="تعطيل تحديد النص في الموقع العام"
          />
        </Card>
      ) : null}

      {tab === "lists" ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card>
            <h2 className="mb-3 font-bold text-navy">مسارات محظورة</h2>
            <p className="mb-3 text-xs text-muted">مثال: /old أو /private*</p>
            <ListEditor items={s.blockedPaths} onChange={(next) => setSec((x) => (x.blockedPaths = next))} placeholder="/path" />
          </Card>
          <Card>
            <h2 className="mb-3 font-bold text-navy">كلمات محظورة في النماذج</h2>
            <ListEditor items={s.blockedWords} onChange={(next) => setSec((x) => (x.blockedWords = next))} placeholder="كلمة" />
          </Card>
          <Card>
            <h2 className="mb-3 font-bold text-navy">بريد مسموح بدخول اللوحة</h2>
            <p className="mb-3 text-xs text-muted">فارغ = السماح لكل الحسابات النشطة</p>
            <ListEditor items={s.allowedEmails} onChange={(next) => setSec((x) => (x.allowedEmails = next))} placeholder="email@tanweer.sa" />
          </Card>
        </div>
      ) : null}

      {tab === "log" ? (
        <Card>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-bold text-navy">سجل الحماية</h2>
            <Btn
              variant="ghost"
              onClick={() =>
                setSec((x) => {
                  x.events = [];
                })
              }
            >
              مسح السجل
            </Btn>
          </div>
          {s.events.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-navy/10 text-right text-muted">
                    <th className="py-2">الوقت</th>
                    <th>النوع</th>
                    <th>التفاصيل</th>
                  </tr>
                </thead>
                <tbody>
                  {s.events.map((e) => (
                    <tr key={e.id} className="border-b border-navy/5">
                      <td className="py-2 text-xs text-muted">{new Date(e.at).toLocaleString("ar-SA")}</td>
                      <td>
                        <Badge tone={e.type === "login-ok" ? "green" : e.type === "lock" ? "red" : "gold"}>
                          {e.type}
                        </Badge>
                      </td>
                      <td>{e.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-muted">لا أحداث بعد. تظهر هنا محاولات الدخول والإرسال المحظور.</p>
          )}
        </Card>
      ) : null}
    </Shell>
  );
}
