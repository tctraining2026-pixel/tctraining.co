import { useState } from "react";
import { Link } from "react-router-dom";
import { useAdmin } from "../context";
import { Badge, Btn, Card, Field, Shell, Stat, inputCls } from "../ui";

const sessions = [
  { id: "s1", city: "الرياض", device: "جوال", page: "/methodology", mins: 4, steps: 5, from: "جوجل" },
  { id: "s2", city: "جدة", device: "سطح مكتب", page: "/services", mins: 7, steps: 6, from: "مباشر" },
  { id: "s3", city: "الدمام", device: "جوال", page: "/contact", mins: 2, steps: 4, from: "واتساب" },
  { id: "s4", city: "الرياض", device: "لوحي", page: "/blog", mins: 6, steps: 3, from: "تويتر" },
  { id: "s5", city: "مكة", device: "جوال", page: "/programs", mins: 3, steps: 4, from: "جوجل" },
  { id: "s6", city: "الرياض", device: "سطح مكتب", page: "/about", mins: 9, steps: 7, from: "لينكدإن" },
];

const events = [
  { id: "ev1", name: "page_view", label: "مشاهدة صفحة", page: "/", city: "الرياض", at: "09:14" },
  { id: "ev2", name: "cta_click", label: "نقر تواصل معنا", page: "/", city: "جدة", at: "09:16" },
  { id: "ev3", name: "page_view", label: "مشاهدة صفحة", page: "/methodology", city: "الرياض", at: "09:18" },
  { id: "ev4", name: "scroll_75", label: "تمرير 75٪", page: "/methodology", city: "الدمام", at: "09:19" },
  { id: "ev5", name: "form_start", label: "بدء النموذج", page: "/contact", city: "الرياض", at: "09:21" },
  { id: "ev6", name: "form_submit", label: "إرسال طلب", page: "/contact", city: "الرياض", at: "09:24" },
  { id: "ev7", name: "article_read", label: "قراءة مقال", page: "/blog/measuring-training-impact", city: "جدة", at: "09:27" },
];

const funnels = [
  {
    id: "f1",
    name: "منهجية ← تواصل",
    steps: [
      { name: "الرئيسية", n: 1240 },
      { name: "المنهجية", n: 410 },
      { name: "التواصل", n: 180 },
      { name: "إرسال", n: 62 },
    ],
  },
  {
    id: "f2",
    name: "خدمات ← طلب برنامج",
    steps: [
      { name: "الخدمات", n: 540 },
      { name: "برنامج", n: 210 },
      { name: "التواصل", n: 96 },
      { name: "إرسال", n: 31 },
    ],
  },
  {
    id: "f3",
    name: "مدونة ← تواصل",
    steps: [
      { name: "المدونة", n: 190 },
      { name: "مقال", n: 120 },
      { name: "التواصل", n: 28 },
      { name: "إرسال", n: 9 },
    ],
  },
];

const campaigns = [
  { name: "رؤية 2030", source: "google", medium: "cpc", sessions: 286, conv: 5.4 },
  { name: "برامج قيادية", source: "linkedin", medium: "social", sessions: 94, conv: 7.1 },
  { name: "تأهيل حكومي", source: "direct", medium: "none", sessions: 410, conv: 3.8 },
  { name: "واتساب الجهة", source: "whatsapp", medium: "referral", sessions: 61, conv: 9.2 },
];

const pagesHeat = [
  { path: "/", score: 92 },
  { path: "/methodology", score: 84 },
  { path: "/services", score: 71 },
  { path: "/contact", score: 66 },
  { path: "/about", score: 58 },
  { path: "/blog", score: 44 },
];

export function TrackingPage() {
  const { state, patch, pushToast } = useAdmin();
  const t = state.settings.tracking;
  const [funnelId, setFunnelId] = useState(funnels[0].id);
  const funnel = funnels.find((f) => f.id === funnelId) ?? funnels[0];
  const maxStep = funnel.steps[0]?.n ?? 1;
  const completed = funnel.steps[funnel.steps.length - 1]?.n ?? 0;
  const rate = maxStep ? ((completed / maxStep) * 100).toFixed(1) : "0";

  const save = () => pushToast({ title: "حُفظت إعدادات التتبع", type: "success" });

  const snippet = `<!-- تتبع تنوير — لا يُعرض في لوحة التحكم -->
<script>
  window.TW_TRACK = "${state.settings.trackingId || "TW-2030"}";
</script>`;

  return (
    <Shell
      title="التتبع الذكي"
      subtitle="متابعة سلوك الزائر، الأهداف، الحملات، وربط أدوات التحليل دون إزعاج أثناء التطوير"
      actions={
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/analytics" className="rounded-xl border border-navy/15 bg-white px-4 py-2 text-sm font-semibold text-navy">
            الإحصائيات
          </Link>
          <Btn onClick={save}>حفظ الإعدادات</Btn>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="جلسات نشطة الآن" value={sessions.length} hint="عرض لحظي للجلسة الحالية" />
        <Stat label="أحداث اليوم" value={events.length + 41} hint="مشاهدات، نقرات، نماذج" />
        <Stat label="مسارات مكتملة" value={completed} hint={`${rate}% من بداية القمع`} />
        <Stat
          label="حالة التتبع"
          value={t.enabled ? "مفعّل" : "متوقف"}
          hint={state.settings.trackingId || "بدون معرّف"}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-navy">القمع الذكي</h2>
            <div className="flex flex-wrap gap-1">
              {funnels.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFunnelId(f.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                    funnelId === f.id ? "bg-navy text-white" : "bg-cream text-navy"
                  }`}
                >
                  {f.name}
                </button>
              ))}
            </div>
          </div>
          <ol className="grid gap-3 sm:grid-cols-4">
            {funnel.steps.map((step, i) => {
              const prev = i === 0 ? step.n : funnel.steps[i - 1].n;
              const drop = prev ? Math.round((1 - step.n / prev) * 100) : 0;
              return (
                <li key={step.name} className="rounded-2xl bg-cream px-3 py-4">
                  <p className="text-xs text-gold-dark">
                    {i + 1} / {funnel.steps.length}
                  </p>
                  <p className="mt-1 font-bold text-navy">{step.name}</p>
                  <p className="mt-2 text-2xl font-bold text-navy">{step.n.toLocaleString("ar-SA")}</p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white">
                    <div className="h-full rounded-full bg-gold" style={{ width: `${(step.n / maxStep) * 100}%` }} />
                  </div>
                  {i > 0 ? <p className="mt-2 text-[11px] text-muted">تسرّب {drop}%</p> : <p className="mt-2 text-[11px] text-muted">نقطة البداية</p>}
                </li>
              );
            })}
          </ol>
        </Card>

        <Card>
          <h2 className="mb-4 font-bold text-navy">أهداف التحويل</h2>
          <ul className="space-y-3 text-sm">
            {(
              [
                ["contact", "إرسال نموذج التواصل"],
                ["methodology", "زيارة المنهجية"],
                ["blog", "قراءة مقال"],
                ["cta", "نقر زر تواصل معنا"],
              ] as const
            ).map(([key, label]) => (
              <li key={key} className="flex items-center justify-between gap-2">
                <span>{label}</span>
                <label className="flex items-center gap-2 text-xs text-muted">
                  <input
                    type="checkbox"
                    checked={t.goals[key]}
                    onChange={(e) =>
                      patch((s) => {
                        s.settings.tracking.goals[key] = e.target.checked;
                        return s;
                      })
                    }
                  />
                  {t.goals[key] ? "مفعّل" : "متوقف"}
                </label>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-bold text-navy">جلسات حالية</h2>
          <ul className="divide-y divide-navy/8">
            {sessions.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <div>
                  <p className="font-semibold text-navy">
                    {s.city} · {s.device}
                  </p>
                  <p className="text-xs text-muted">
                    {s.page} · {s.steps} خطوات · من {s.from}
                  </p>
                </div>
                <Badge tone="navy">{s.mins} د</Badge>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="mb-4 font-bold text-navy">سجل الأحداث</h2>
          <ul className="divide-y divide-navy/8">
            {events.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <div>
                  <p className="font-semibold text-navy">{e.label}</p>
                  <p className="font-mono text-[11px] text-muted">
                    {e.name} · {e.page}
                  </p>
                </div>
                <span className="text-xs text-muted">
                  {e.city} · {e.at}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-bold text-navy">حملات UTM</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead className="text-muted">
                <tr>
                  <th className="pb-2 text-start">الحملة</th>
                  <th className="pb-2 text-start">المصدر</th>
                  <th className="pb-2 text-start">الوسيط</th>
                  <th className="pb-2 text-start">جلسات</th>
                  <th className="pb-2 text-start">تحويل</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((c) => (
                  <tr key={c.name} className="border-t border-navy/8">
                    <td className="py-2 font-medium text-navy">{c.name}</td>
                    <td>{c.source}</td>
                    <td>{c.medium}</td>
                    <td>{c.sessions}</td>
                    <td className="font-semibold text-gold-dark">{c.conv}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <h2 className="mb-4 font-bold text-navy">تفاعل الصفحات</h2>
          <ul className="space-y-3">
            {pagesHeat.map((p) => (
              <li key={p.path}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-mono text-navy">{p.path}</span>
                  <span className="text-xs text-gold-dark">{p.score}/100</span>
                </div>
                <div className="h-2 rounded-full bg-navy/8">
                  <div className="h-full rounded-full bg-gradient-to-l from-gold to-navy" style={{ width: `${p.score}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-navy">ربط أدوات التحليل</h2>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={t.enabled}
              onChange={(e) =>
                patch((s) => {
                  s.settings.tracking.enabled = e.target.checked;
                  return s;
                })
              }
            />
            تفعيل التتبع على الموقع العام
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="معرّف تنوير">
            <input
              className={inputCls}
              value={state.settings.trackingId}
              onChange={(e) =>
                patch((s) => {
                  s.settings.trackingId = e.target.value;
                  return s;
                })
              }
            />
          </Field>
          <Field label="Google Analytics 4">
            <input
              className={inputCls}
              placeholder="G-XXXXXXXX"
              value={t.ga4}
              onChange={(e) =>
                patch((s) => {
                  s.settings.tracking.ga4 = e.target.value;
                  return s;
                })
              }
            />
          </Field>
          <Field label="Cloudflare Web Analytics">
            <input
              className={inputCls}
              placeholder="token"
              value={t.cloudflare}
              onChange={(e) =>
                patch((s) => {
                  s.settings.tracking.cloudflare = e.target.value;
                  return s;
                })
              }
            />
          </Field>
          <Field label="Meta Pixel (اختياري)">
            <input
              className={inputCls}
              placeholder="000000000"
              value={t.pixel}
              onChange={(e) =>
                patch((s) => {
                  s.settings.tracking.pixel = e.target.value;
                  return s;
                })
              }
            />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={t.honorDnt}
            onChange={(e) =>
              patch((s) => {
                s.settings.tracking.honorDnt = e.target.checked;
                return s;
              })
            }
          />
          احترام إشارة «عدم التتبع» في المتصفح
        </label>
        <p className="text-xs text-muted">
          المعرّفات تُحفظ هنا فقط. الربط الفعلي يتم لاحقًا من الخادم دون إظهار أسرار في المتصفح. أثناء التطوير المحلي لا تُرسل أحداث وهمية.
        </p>
      </Card>

      <Card>
        <h2 className="mb-3 font-bold text-navy">مقطع التتبع للموقع</h2>
        <pre className="overflow-auto rounded-xl bg-navy p-4 text-xs leading-6 text-cream">{snippet}</pre>
        <div className="mt-3">
          <Btn
            variant="ghost"
            onClick={() => {
              void navigator.clipboard.writeText(snippet);
              pushToast({ title: "نُسخ المقطع", type: "success" });
            }}
          >
            نسخ المقطع
          </Btn>
        </div>
      </Card>
    </Shell>
  );
}
