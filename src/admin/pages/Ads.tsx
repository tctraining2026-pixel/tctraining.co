import { useMemo, useState } from "react";
import { useAdmin } from "../context";
import { uid } from "../store";
import { Badge, Btn, Card, Dropzone, Empty, Field, Shell, Stat, inputCls } from "../ui";
import type { Ad, AdPlacement } from "../types";

const placements: { id: AdPlacement; name: string; hint: string }[] = [
  { id: "home-hero", name: "أعلى الرئيسية", hint: "شريط بعد السلايدر" },
  { id: "home-mid", name: "وسط الرئيسية", hint: "بين الخدمات والميزات" },
  { id: "sidebar", name: "جانبي", hint: "صفحات داخلية" },
  { id: "footer", name: "التذييل", hint: "قبل معلومات التواصل" },
  { id: "blog-top", name: "أعلى المدونة", hint: "قبل قائمة المقالات" },
];

const placeName = (id: string) => placements.find((p) => p.id === id)?.name ?? id;

function emptyAd(): Ad {
  return {
    id: uid("ad"),
    name: "",
    placement: "home-mid",
    image: "/brand/hero-1.png",
    url: "/contact",
    active: true,
    alt: "",
    startAt: new Date().toISOString().slice(0, 10),
    endAt: "",
    impressions: 0,
    clicks: 0,
  };
}

function ctr(ad: Ad) {
  const im = ad.impressions ?? 0;
  const cl = ad.clicks ?? 0;
  return im ? ((cl / im) * 100).toFixed(1) : "0.0";
}

function isScheduled(ad: Ad) {
  const today = new Date().toISOString().slice(0, 10);
  if (ad.startAt && ad.startAt > today) return "قادم";
  if (ad.endAt && ad.endAt < today) return "منتهٍ";
  return "ضمن الفترة";
}

export function AdsPage() {
  const { state, patch, pushToast } = useAdmin();
  const [edit, setEdit] = useState<Ad | null>(null);
  const [filter, setFilter] = useState<"all" | "active" | AdPlacement>("all");

  const ads = state.ads;
  const impressions = ads.reduce((a, x) => a + (x.impressions ?? 0), 0);
  const clicks = ads.reduce((a, x) => a + (x.clicks ?? 0), 0);
  const active = ads.filter((a) => a.active).length;

  const list = useMemo(() => {
    return ads.filter((a) => {
      if (filter === "all") return true;
      if (filter === "active") return a.active;
      return a.placement === filter;
    });
  }, [ads, filter]);

  const save = () => {
    if (!edit) return;
    if (!edit.name.trim()) {
      pushToast({ title: "أدخل اسم الإعلان", type: "warning" });
      return;
    }
    patch((s) => {
      const i = s.ads.findIndex((a) => a.id === edit.id);
      if (i >= 0) s.ads[i] = edit;
      else s.ads.unshift(edit);
      return s;
    });
    pushToast({ title: "حُفظ الإعلان", type: "success" });
    setEdit(null);
  };

  return (
    <Shell
      title="نظام الإعلانات"
      subtitle="بنرات بمواضع محددة، جدولة، معاينة، وقياس النقرات"
      actions={
        <Btn onClick={() => setEdit(emptyAd())}>إعلان جديد</Btn>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="الإعلانات" value={ads.length} hint={`${active} نشط`} />
        <Stat label="المشاهدات" value={impressions.toLocaleString("ar-SA")} />
        <Stat label="النقرات" value={clicks.toLocaleString("ar-SA")} />
        <Stat label="متوسط CTR" value={`${impressions ? ((clicks / impressions) * 100).toFixed(1) : "0.0"}%`} />
      </div>

      <Card>
        <h2 className="mb-3 font-bold text-navy">خريطة المواضع</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {placements.map((p) => {
            const n = ads.filter((a) => a.placement === p.id && a.active).length;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setFilter(p.id)}
                className={`rounded-2xl border p-3 text-start ${
                  filter === p.id ? "border-gold bg-cream" : "border-navy/8 bg-white"
                }`}
              >
                <p className="text-sm font-bold text-navy">{p.name}</p>
                <p className="mt-1 text-xs text-muted">{p.hint}</p>
                <p className="mt-2 text-xs font-semibold text-gold-dark">{n} نشط</p>
              </button>
            );
          })}
        </div>
      </Card>

      {edit ? (
        <Card className="space-y-4">
          <h2 className="font-bold text-navy">{ads.some((a) => a.id === edit.id) ? "تحرير إعلان" : "إعلان جديد"}</h2>
          <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="الاسم">
                  <input className={inputCls} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
                </Field>
                <Field label="الموضع">
                  <select
                    className={inputCls}
                    value={edit.placement}
                    onChange={(e) => setEdit({ ...edit, placement: e.target.value as AdPlacement })}
                  >
                    {placements.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="الرابط">
                  <input className={inputCls} value={edit.url} onChange={(e) => setEdit({ ...edit, url: e.target.value })} />
                </Field>
                <Field label="النص البديل">
                  <input className={inputCls} value={edit.alt ?? ""} onChange={(e) => setEdit({ ...edit, alt: e.target.value })} />
                </Field>
                <Field label="يبدأ">
                  <input
                    type="date"
                    className={inputCls}
                    value={edit.startAt ?? ""}
                    onChange={(e) => setEdit({ ...edit, startAt: e.target.value })}
                  />
                </Field>
                <Field label="ينتهي">
                  <input
                    type="date"
                    className={inputCls}
                    value={edit.endAt ?? ""}
                    onChange={(e) => setEdit({ ...edit, endAt: e.target.value })}
                  />
                </Field>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={edit.active} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} />
                تفعيل الإعلان
              </label>
              <div className="flex flex-wrap gap-2">
                {["/brand/logo.png", "/brand/hero-1.png", "/brand/hero-2.png", "/brand/hero-3.png"].map((src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setEdit({ ...edit, image: src })}
                    className={`overflow-hidden rounded-xl border-2 ${edit.image === src ? "border-gold" : "border-transparent"}`}
                  >
                    <img src={src} alt="" className="h-14 w-20 object-cover" />
                  </button>
                ))}
              </div>
              <Dropzone
                label="اسحب صورة البنر أو اختر ملفًا"
                onFiles={(files) => {
                  const f = files[0];
                  if (!f) return;
                  const r = new FileReader();
                  r.onload = () => setEdit({ ...edit, image: String(r.result) });
                  r.readAsDataURL(f);
                }}
              />
              <div className="flex gap-2">
                <Btn onClick={save}>حفظ</Btn>
                <Btn variant="ghost" onClick={() => setEdit(null)}>
                  إلغاء
                </Btn>
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-navy">معاينة</p>
              <div className="overflow-hidden rounded-2xl border border-navy/10 bg-navy">
                <img src={edit.image} alt={edit.alt || edit.name} className="h-40 w-full object-cover opacity-90" />
                <div className="p-4 text-cream">
                  <p className="text-xs text-gold">{placeName(edit.placement)}</p>
                  <p className="mt-1 font-bold">{edit.name || "اسم الإعلان"}</p>
                  <p className="mt-1 text-xs text-cream/70">{edit.url}</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${filter === "all" ? "bg-navy text-white" : "bg-cream text-navy"}`}
        >
          الكل
        </button>
        <button
          type="button"
          onClick={() => setFilter("active")}
          className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${filter === "active" ? "bg-navy text-white" : "bg-cream text-navy"}`}
        >
          النشط فقط
        </button>
      </div>

      {list.length === 0 ? <Empty text="لا إعلانات في هذا التصفية" /> : null}
      <div className="grid gap-4 lg:grid-cols-2">
        {list.map((ad) => (
          <Card key={ad.id}>
            <img src={ad.image} alt={ad.alt || ad.name} className="mb-3 h-36 w-full rounded-xl object-cover" />
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-bold text-navy">{ad.name}</h3>
              <Badge tone={ad.active ? "green" : "muted"}>{ad.active ? "نشط" : "متوقف"}</Badge>
              <Badge tone="gold">{placeName(ad.placement)}</Badge>
              <Badge tone={isScheduled(ad) === "ضمن الفترة" ? "navy" : "muted"}>{isScheduled(ad)}</Badge>
            </div>
            <p className="mt-2 text-xs text-muted">{ad.url}</p>
            <p className="mt-2 text-sm text-navy">
              {(ad.impressions ?? 0).toLocaleString("ar-SA")} مشاهدة · {(ad.clicks ?? 0).toLocaleString("ar-SA")} نقرة · CTR {ctr(ad)}%
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Btn variant="ghost" onClick={() => setEdit({ ...ad })}>
                تحرير
              </Btn>
              <Btn
                variant="ghost"
                onClick={() =>
                  patch((s) => {
                    const x = s.ads.find((a) => a.id === ad.id);
                    if (x) x.active = !x.active;
                    return s;
                  })
                }
              >
                {ad.active ? "إيقاف" : "تفعيل"}
              </Btn>
              <Btn
                variant="ghost"
                onClick={() => {
                  const copy = { ...ad, id: uid("ad"), name: `${ad.name} (نسخة)`, impressions: 0, clicks: 0 };
                  patch((s) => {
                    s.ads.unshift(copy);
                    return s;
                  });
                  pushToast({ title: "تم نسخ الإعلان", type: "success" });
                }}
              >
                نسخ
              </Btn>
              <Btn
                variant="danger"
                onClick={() =>
                  patch((s) => {
                    s.ads = s.ads.filter((a) => a.id !== ad.id);
                    return s;
                  })
                }
              >
                حذف
              </Btn>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="mb-4 font-bold text-navy">أداء الإعلانات</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-muted">
              <tr>
                <th className="pb-2 text-start">الإعلان</th>
                <th className="pb-2 text-start">الموضع</th>
                <th className="pb-2 text-start">المشاهدات</th>
                <th className="pb-2 text-start">النقرات</th>
                <th className="pb-2 text-start">CTR</th>
                <th className="pb-2 text-start">الحالة</th>
              </tr>
            </thead>
            <tbody>
              {ads.map((ad) => (
                <tr key={ad.id} className="border-t border-navy/8">
                  <td className="py-2 font-medium text-navy">{ad.name}</td>
                  <td>{placeName(ad.placement)}</td>
                  <td>{(ad.impressions ?? 0).toLocaleString("ar-SA")}</td>
                  <td>{(ad.clicks ?? 0).toLocaleString("ar-SA")}</td>
                  <td className="font-semibold text-gold-dark">{ctr(ad)}%</td>
                  <td>
                    <Badge tone={ad.active ? "green" : "muted"}>{ad.active ? "نشط" : "متوقف"}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </Shell>
  );
}
