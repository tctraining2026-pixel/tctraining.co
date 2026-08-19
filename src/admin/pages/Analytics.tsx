import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAdmin } from "../context";
import { Badge, Btn, Card, Shell, Stat } from "../ui";
import type { Visit } from "../types";

type Range = 7 | 14 | 30;

function buildSeries(stored: Visit[], days: number): Visit[] {
  const byDay = new Map(stored.map((v) => [v.day, v]));
  return Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    const key = d.toISOString().slice(0, 10);
    const hit = byDay.get(key);
    if (hit) return hit;
    const count = 70 + Math.round(Math.sin(i / 2.2) * 36) + i * 4;
    return { day: key, count, unique: Math.round(count * 0.71) };
  });
}

function sum(list: Visit[], key: "count" | "unique") {
  return list.reduce((a, v) => a + v[key], 0);
}

function delta(curr: number, prev: number) {
  if (!prev) return 0;
  return Math.round(((curr - prev) / prev) * 100);
}

function Delta({ value }: { value: number }) {
  const up = value >= 0;
  return (
    <span className={`text-xs font-bold ${up ? "text-emerald-700" : "text-red-600"}`}>
      {up ? "▲" : "▼"} {Math.abs(value)}%
    </span>
  );
}

function ShareBar({ value, max, label, hint }: { value: number; max: number; label: string; hint?: string }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2 text-sm">
        <span className="font-medium text-navy">{label}</span>
        <span className="text-xs text-muted">
          {hint ?? value.toLocaleString("ar-SA")} · {pct}%
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-navy/8">
        <div className="h-full rounded-full bg-gradient-to-l from-gold to-navy" style={{ width: `${Math.max(pct, 3)}%` }} />
      </div>
    </div>
  );
}

const pagesSeed = [
  { path: "/", name: "الرئيسية", views: 1240, unique: 910, bounce: 29, duration: "2:18", conv: 3.1 },
  { path: "/about", name: "عن تنوير", views: 610, unique: 470, bounce: 34, duration: "2:54", conv: 2.4 },
  { path: "/services", name: "الخدمات", views: 540, unique: 410, bounce: 31, duration: "3:12", conv: 5.8 },
  { path: "/methodology", name: "المنهجية", views: 410, unique: 330, bounce: 22, duration: "4:05", conv: 6.2 },
  { path: "/programs", name: "البرامج", views: 280, unique: 220, bounce: 36, duration: "2:41", conv: 4.1 },
  { path: "/sectors", name: "القطاعات", views: 240, unique: 190, bounce: 38, duration: "2:09", conv: 2.8 },
  { path: "/contact", name: "تواصل", views: 380, unique: 310, bounce: 18, duration: "3:40", conv: 18.4 },
  { path: "/blog", name: "المدونة", views: 190, unique: 150, bounce: 41, duration: "3:22", conv: 1.6 },
];

const cities = [
  { name: "الرياض", value: 48 },
  { name: "جدة", value: 22 },
  { name: "الدمام", value: 12 },
  { name: "مكة المكرمة", value: 8 },
  { name: "المدينة المنورة", value: 5 },
  { name: "أخرى", value: 5 },
];

const sources = [
  { name: "بحث جوجل", value: 41 },
  { name: "مباشر", value: 28 },
  { name: "منصات التواصل", value: 18 },
  { name: "إحالة مواقع", value: 8 },
  { name: "واتساب", value: 5 },
];

const devices = [
  { name: "الجوال", value: 64 },
  { name: "سطح المكتب", value: 29 },
  { name: "اللوحي", value: 7 },
];

const funnel = [
  { name: "زيارة الموقع", value: 100 },
  { name: "تصفح خدمة", value: 54 },
  { name: "قراءة المنهجية", value: 31 },
  { name: "فتح التواصل", value: 14 },
  { name: "إرسال طلب", value: 4.8 },
];

const hours = [4, 3, 2, 2, 3, 6, 11, 22, 41, 58, 62, 55, 48, 44, 39, 36, 42, 51, 47, 38, 29, 18, 11, 7];

export function AnalyticsPage() {
  const { state } = useAdmin();
  const [range, setRange] = useState<Range>(14);
  const [tab, setTab] = useState<"pages" | "blog">("pages");

  const curr = useMemo(() => buildSeries(state.visits, range), [state.visits, range]);
  const prev = useMemo(() => buildSeries(state.visits, range * 2).slice(0, range), [state.visits, range]);

  const visits = sum(curr, "count");
  const unique = sum(curr, "unique");
  const prevVisits = sum(prev, "count");
  const prevUnique = sum(prev, "unique");
  const maxDay = Math.max(...curr.map((v) => v.count), 1);
  const pagesPerSession = (visits / Math.max(unique, 1)).toFixed(2);
  const bounce = 38;
  const duration = "2:41";
  const conversion = 4.8;
  const peak = curr.reduce((a, v) => (v.count > a.count ? v : a), curr[0]);
  const pageViews = pagesSeed.reduce((a, p) => a + p.views, 0);

  const exportCsv = () => {
    const rows = ["التاريخ,الزيارات,الزوار الفريدون", ...curr.map((v) => `${v.day},${v.count},${v.unique}`)];
    const blob = new Blob(["\uFEFF" + rows.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `tanweer-analytics-${range}d.csv`;
    a.click();
  };

  return (
    <Shell
      title="الإحصائيات"
      subtitle="تحليل أداء موقع تنوير داخل المملكة — زيارات، مصادر، مدن، وتحويل إلى تواصل"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {([7, 14, 30] as Range[]).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setRange(d)}
              className={`rounded-xl px-3 py-2 text-sm font-semibold ${
                range === d ? "bg-navy text-white" : "border border-navy/15 bg-white text-navy"
              }`}
            >
              {d} يومًا
            </button>
          ))}
          <Btn variant="ghost" onClick={exportCsv}>
            تصدير CSV
          </Btn>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="relative overflow-hidden">
          <span className="absolute inset-y-0 start-0 w-1 bg-gold" />
          <p className="text-xs font-medium tracking-wide text-muted">الزيارات</p>
          <p className="mt-2 text-2xl font-bold text-navy">{visits.toLocaleString("ar-SA")}</p>
          <p className="mt-1">
            <Delta value={delta(visits, prevVisits)} />
            <span className="ms-1 text-xs text-muted">مقابل الفترة السابقة</span>
          </p>
        </Card>
        <Card className="relative overflow-hidden">
          <span className="absolute inset-y-0 start-0 w-1 bg-gold" />
          <p className="text-xs font-medium tracking-wide text-muted">زوار فريدون</p>
          <p className="mt-2 text-2xl font-bold text-navy">{unique.toLocaleString("ar-SA")}</p>
          <p className="mt-1">
            <Delta value={delta(unique, prevUnique)} />
          </p>
        </Card>
        <Stat label="معدل الارتداد" value={`${bounce}%`} hint="أفضل من متوسط القطاع" />
        <Stat label="متوسط المدة" value={duration} hint={`${pagesPerSession} صفحة / جلسة`} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="تحويل إلى تواصل" value={`${conversion}%`} hint="من الزيارة إلى النموذج" />
        <Stat label="أعلى يوم" value={peak?.count ?? 0} hint={peak?.day} />
        <Stat label="اللغة" value="92% عربي" hint="8% English" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-navy">الزيارات والزوار يوميًا</h2>
            <p className="text-xs text-muted">
              الذروة: {peak?.day} · {peak?.count} زيارة
            </p>
          </div>
          <div className="flex h-52 items-end gap-1">
            {curr.map((v) => (
              <div key={v.day} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                <div className="flex h-44 w-full items-end gap-0.5">
                  <div
                    className="flex-1 rounded-t bg-navy"
                    style={{ height: `${Math.max((v.count / maxDay) * 100, 4)}%` }}
                    title={`زيارات ${v.count}`}
                  />
                  <div
                    className="flex-1 rounded-t bg-gold"
                    style={{ height: `${Math.max((v.unique / maxDay) * 100, 3)}%` }}
                    title={`فريدون ${v.unique}`}
                  />
                </div>
                <span className="text-[9px] text-muted">{v.day.slice(8)}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex gap-4 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <i className="inline-block h-2.5 w-2.5 rounded-sm bg-navy" /> الزيارات
            </span>
            <span className="flex items-center gap-1.5">
              <i className="inline-block h-2.5 w-2.5 rounded-sm bg-gold" /> الزوار الفريدون
            </span>
          </div>
        </Card>
        <Card>
          <h2 className="mb-4 font-bold text-navy">مسار التحويل</h2>
          <ul className="space-y-3">
            {funnel.map((f, i) => (
              <li key={f.name}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-navy">
                    {i + 1}. {f.name}
                  </span>
                  <span className="font-semibold text-gold-dark">{f.value}%</span>
                </div>
                <div className="h-2 rounded-full bg-navy/8">
                  <div className="h-full rounded-full bg-gold" style={{ width: `${f.value}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <Link to="/admin/tracking" className="mt-4 inline-block text-xs font-semibold text-gold-dark">
            فتح التتبع الذكي
          </Link>
        </Card>
      </div>

      <Card>
        <h2 className="mb-4 font-bold text-navy">التوزيع حسب ساعة اليوم</h2>
        <div className="flex h-28 items-end gap-1">
          {hours.map((h, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <div
                className={`w-full rounded-t ${h >= 50 ? "bg-gold" : "bg-navy-soft"}`}
                style={{ height: `${(h / 62) * 100}%` }}
                title={`${String(i).padStart(2, "0")}:00 — ${h}`}
              />
              {i % 3 === 0 ? <span className="text-[9px] text-muted">{i}</span> : <span className="h-3" />}
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">أعلى نشاط بين 9–11 صباحًا و 5–7 مساءً — نمط مناسب للجهات الحكومية والخاصة.</p>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="space-y-4">
          <h2 className="font-bold text-navy">المدن</h2>
          {cities.map((c) => (
            <ShareBar key={c.name} label={c.name} value={c.value} max={100} hint={`${c.value}%`} />
          ))}
        </Card>
        <Card className="space-y-4">
          <h2 className="font-bold text-navy">مصادر الزيارات</h2>
          {sources.map((c) => (
            <ShareBar key={c.name} label={c.name} value={c.value} max={100} hint={`${c.value}%`} />
          ))}
        </Card>
        <Card className="space-y-4">
          <h2 className="font-bold text-navy">الأجهزة</h2>
          {devices.map((c) => (
            <ShareBar key={c.name} label={c.name} value={c.value} max={100} hint={`${c.value}%`} />
          ))}
          <div className="rounded-xl bg-cream px-3 py-3 text-xs text-muted">
            أكثر من ثلثي الزيارات من الجوال — الصفحات العامة متجاوبة بالكامل.
          </div>
        </Card>
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold text-navy">أداء الصفحات</h2>
          <div className="flex gap-1 rounded-xl bg-cream p-1">
            <button
              type="button"
              onClick={() => setTab("pages")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${tab === "pages" ? "bg-navy text-white" : "text-navy"}`}
            >
              صفحات الموقع
            </button>
            <button
              type="button"
              onClick={() => setTab("blog")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${tab === "blog" ? "bg-navy text-white" : "text-navy"}`}
            >
              المدونة
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="text-muted">
              <tr>
                <th className="pb-2 text-start">الصفحة</th>
                <th className="pb-2 text-start">المسار</th>
                <th className="pb-2 text-start">المشاهدات</th>
                <th className="pb-2 text-start">فريدون</th>
                <th className="pb-2 text-start">الارتداد</th>
                <th className="pb-2 text-start">المدة</th>
                <th className="pb-2 text-start">التحويل</th>
              </tr>
            </thead>
            <tbody>
              {tab === "pages"
                ? pagesSeed.map((p) => (
                    <tr key={p.path} className="border-t border-navy/8">
                      <td className="py-2.5 font-medium text-navy">{p.name}</td>
                      <td className="font-mono text-xs text-muted">{p.path}</td>
                      <td>{p.views.toLocaleString("ar-SA")}</td>
                      <td>{p.unique.toLocaleString("ar-SA")}</td>
                      <td>
                        <Badge tone={p.bounce <= 25 ? "green" : p.bounce >= 38 ? "gold" : "muted"}>{p.bounce}%</Badge>
                      </td>
                      <td>{p.duration}</td>
                      <td className="font-semibold text-gold-dark">{p.conv}%</td>
                    </tr>
                  ))
                : state.posts.map((p, i) => (
                    <tr key={p.id} className="border-t border-navy/8">
                      <td className="py-2.5 font-medium text-navy">{p.title}</td>
                      <td className="font-mono text-xs text-muted">/blog/{p.slug}</td>
                      <td>{(190 - i * 40).toLocaleString("ar-SA")}</td>
                      <td>{(140 - i * 28).toLocaleString("ar-SA")}</td>
                      <td>
                        <Badge tone="muted">{36 + i * 3}%</Badge>
                      </td>
                      <td>3:{20 + i * 8}</td>
                      <td className="font-semibold text-gold-dark">{(2.1 - i * 0.4).toFixed(1)}%</td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">إجمالي مشاهدات الصفحات الأساسية: {pageViews.toLocaleString("ar-SA")}</p>
      </Card>
    </Shell>
  );
}
