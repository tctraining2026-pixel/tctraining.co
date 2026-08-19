import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAdmin } from "../context";
import { Badge, Btn, Card, Field, Shell, Stat, inputCls } from "../ui";

type Kind = "core" | "page" | "post";
type Row = {
  key: string;
  kind: Kind;
  name: string;
  path: string;
  title: string;
  desc: string;
};

function autoSeo(title: string, desc: string, suffix: string, fallback: string) {
  let t = title.trim() || "تنوير للحلول الإدارية والتدريب";
  if (suffix && !t.includes(suffix.trim()) && !t.includes("|")) t = `${t}${suffix}`;
  const d = (desc.trim() || fallback).slice(0, 155);
  return { t, d };
}

function titleScore(t: string) {
  const n = t.length;
  if (n >= 50 && n <= 60) return 100;
  if (n >= 40 && n <= 70) return 70;
  if (!n) return 0;
  return 40;
}

function descScore(d: string) {
  const n = d.length;
  if (n >= 120 && n <= 155) return 100;
  if (n >= 80 && n <= 170) return 70;
  if (!n) return 0;
  return 40;
}

function Meter({ value, min, max, label }: { value: number; min: number; max: number; label: string }) {
  const ok = value >= min && value <= max;
  const warn = value > 0 && (value < min || value > max);
  return (
    <div>
      <div className="mb-1 flex justify-between text-[11px] text-muted">
        <span>{label}</span>
        <span className={ok ? "text-emerald-700" : warn ? "text-amber-700" : "text-red-600"}>
          {value}/{max}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-navy/8">
        <div
          className={`h-full ${ok ? "bg-emerald-600" : warn ? "bg-amber-500" : "bg-red-500"}`}
          style={{ width: `${Math.min((value / max) * 100, 100)}%` }}
        />
      </div>
    </div>
  );
}

function Serp({ url, title, desc }: { url: string; title: string; desc: string }) {
  return (
    <div className="rounded-xl border border-navy/8 bg-[#fff] p-3">
      <p className="truncate text-[12px] text-[#202124]">{url.replace(/^https?:\/\//, "")}</p>
      <p className="mt-0.5 truncate text-[18px] leading-6 text-[#1a0dab]">{title || "عنوان الصفحة"}</p>
      <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-[#4d5156]">{desc || "وصف الميتا يظهر هنا لزائر جوجل."}</p>
    </div>
  );
}

export function SeoPage() {
  const { state, patch, pushToast } = useAdmin();
  const seo = state.settings.seo;
  const [tab, setTab] = useState<"core" | "page" | "post">("core");
  const [q, setQ] = useState("");
  const [onlyIssues, setOnlyIssues] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  const rows: Row[] = useMemo(() => {
    const core = state.settings.seoCore.map((c) => ({
      key: `core:${c.path}`,
      kind: "core" as const,
      name: c.name,
      path: c.path,
      title: c.title,
      desc: c.desc,
    }));
    const pages = state.pages.map((p) => ({
      key: `page:${p.id}`,
      kind: "page" as const,
      name: p.title,
      path: `/p/${p.slug}`,
      title: p.seoTitle,
      desc: p.seoDesc,
    }));
    const posts = state.posts.map((p) => ({
      key: `post:${p.id}`,
      kind: "post" as const,
      name: p.title,
      path: `/blog/${p.slug}`,
      title: p.seoTitle,
      desc: p.seoDesc,
    }));
    return [...core, ...pages, ...posts];
  }, [state]);

  const titles = rows.map((r) => r.title.trim()).filter(Boolean);
  const issues = rows.flatMap((r) => {
    const list: string[] = [];
    if (!r.title) list.push("بدون عنوان");
    else if (r.title.length < 40) list.push("عنوان قصير");
    else if (r.title.length > 70) list.push("عنوان طويل");
    if (!r.desc) list.push("بدون وصف");
    else if (r.desc.length < 80) list.push("وصف قصير");
    else if (r.desc.length > 165) list.push("وصف طويل");
    if (r.title && titles.filter((t) => t === r.title.trim()).length > 1) list.push("عنوان مكرر");
    if (seo.focusKw && r.title && !r.title.includes(seo.focusKw) && !r.desc.includes(seo.focusKw)) list.push("الكلمة المفتاحية غائبة");
    return list.length ? [{ ...r, list }] : [];
  });

  const ready = rows.filter((r) => titleScore(r.title) >= 70 && descScore(r.desc) >= 70).length;
  const health = rows.length ? Math.round((ready / rows.length) * 100) : 0;

  const visible = rows.filter((r) => {
    if (r.kind !== tab) return false;
    if (q.trim() && !`${r.name} ${r.path} ${r.title} ${r.desc}`.includes(q.trim())) return false;
    if (onlyIssues && !issues.some((i) => i.key === r.key)) return false;
    return true;
  });

  const write = (row: Row, title: string, desc: string) => {
    patch((s) => {
      if (row.kind === "core") {
        const x = s.settings.seoCore.find((c) => `core:${c.path}` === row.key);
        if (x) {
          x.title = title;
          x.desc = desc;
        }
      } else if (row.kind === "page") {
        const x = s.pages.find((p) => `page:${p.id}` === row.key);
        if (x) {
          x.seoTitle = title;
          x.seoDesc = desc;
        }
      } else {
        const x = s.posts.find((p) => `post:${p.id}` === row.key);
        if (x) {
          x.seoTitle = title;
          x.seoDesc = desc;
        }
      }
      return s;
    });
  };

  const applyAll = () => {
    patch((s) => {
      s.settings.seoCore = s.settings.seoCore.map((c) => {
        const a = autoSeo(c.title || c.name, c.desc, s.settings.seo.titleSuffix, s.settings.seo.defaultDesc);
        return { ...c, title: a.t, desc: a.d };
      });
      s.pages = s.pages.map((p) => {
        const a = autoSeo(p.seoTitle || p.title, p.seoDesc, s.settings.seo.titleSuffix, s.settings.seo.defaultDesc);
        return { ...p, seoTitle: a.t, seoDesc: a.d };
      });
      s.posts = s.posts.map((p) => {
        const a = autoSeo(p.seoTitle || p.title, p.seoDesc || p.excerpt, s.settings.seo.titleSuffix, s.settings.seo.defaultDesc);
        return { ...p, seoTitle: a.t, seoDesc: a.d };
      });
      return s;
    });
    pushToast({ title: "تم توليد السيو لكل الصفحات والمقالات", type: "success" });
  };

  const snippet = `<title>${seoCoreTitle(state.settings.seoCore)}</title>
<meta name="description" content="${seo.defaultDesc}" />
<meta property="og:image" content="${state.settings.siteUrl}${seo.ogImage}" />
<meta name="robots" content="${seo.indexable ? "index,follow" : "noindex"}" />`;

  return (
    <Shell
      title="السيو الذكي"
      subtitle="فحص الصحة، معاينة جوجل، وتوليد العناوين والأوصاف بالعربية"
      actions={
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/robots" className="rounded-xl border border-navy/15 bg-white px-4 py-2 text-sm font-semibold text-navy">
            Robots
          </Link>
          <Link to="/admin/sitemap" className="rounded-xl border border-navy/15 bg-white px-4 py-2 text-sm font-semibold text-navy">
            Sitemap
          </Link>
          <Btn onClick={applyAll}>تهيئة الكل تلقائيًا</Btn>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="relative overflow-hidden">
          <span className="absolute inset-y-0 start-0 w-1 bg-gold" />
          <p className="text-xs text-muted">صحة السيو</p>
          <p className="mt-2 text-2xl font-bold text-navy">{health}%</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-navy/10">
            <div className="h-full bg-gradient-to-l from-gold to-navy" style={{ width: `${health}%` }} />
          </div>
        </Card>
        <Stat label="جاهز للفهرسة" value={ready} hint={`من ${rows.length} صفحة`} />
        <Stat label="يحتاج تحسين" value={issues.length} hint="عنوان أو وصف أو تكرار" />
        <Stat label="الكلمة المفتاحية" value={seo.focusKw || "—"} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <h2 className="font-bold text-navy">الإعدادات العامة</h2>
          <Field label="لاحقة العنوان">
            <input
              className={inputCls}
              value={seo.titleSuffix}
              onChange={(e) =>
                patch((s) => {
                  s.settings.seo.titleSuffix = e.target.value;
                  return s;
                })
              }
            />
          </Field>
          <Field label="الوصف الافتراضي">
            <textarea
              className={inputCls + " min-h-20"}
              value={seo.defaultDesc}
              onChange={(e) =>
                patch((s) => {
                  s.settings.seo.defaultDesc = e.target.value;
                  return s;
                })
              }
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="الكلمة المفتاحية">
              <input
                className={inputCls}
                value={seo.focusKw}
                onChange={(e) =>
                  patch((s) => {
                    s.settings.seo.focusKw = e.target.value;
                    return s;
                  })
                }
              />
            </Field>
            <Field label="صورة المشاركة (OG)">
              <input
                className={inputCls}
                value={seo.ogImage}
                onChange={(e) =>
                  patch((s) => {
                    s.settings.seo.ogImage = e.target.value;
                    return s;
                  })
                }
              />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={seo.indexable}
              onChange={(e) =>
                patch((s) => {
                  s.settings.seo.indexable = e.target.checked;
                  return s;
                })
              }
            />
            السماح لمحركات البحث بفهرسة الموقع
          </label>
        </Card>
        <Card className="space-y-3">
          <h2 className="font-bold text-navy">قائمة الفحص</h2>
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between">
              <span>Robots يمنع /admin</span>
              <Badge tone={state.settings.robots.includes("Disallow: /admin") ? "green" : "gold"}>
                {state.settings.robots.includes("Disallow: /admin") ? "جاهز" : "راجع"}
              </Badge>
            </li>
            <li className="flex justify-between">
              <span>خريطة الموقع</span>
              <Link to="/admin/sitemap" className="text-xs font-semibold text-gold-dark">
                توليد
              </Link>
            </li>
            <li className="flex justify-between">
              <span>تحويلات قديمة</span>
              <Badge tone={state.redirects.length ? "green" : "muted"}>{state.redirects.length}</Badge>
            </li>
            <li className="flex justify-between">
              <span>صورة OG</span>
              <Badge tone={seo.ogImage ? "green" : "gold"}>{seo.ogImage ? "محددة" : "ناقصة"}</Badge>
            </li>
          </ul>
          <pre className="overflow-auto rounded-xl bg-navy p-3 text-[11px] leading-5 text-cream">{snippet}</pre>
          <Btn
            variant="ghost"
            onClick={() => {
              void navigator.clipboard.writeText(snippet);
              pushToast({ title: "نُسخت الوسوم", type: "success" });
            }}
          >
            نسخ وسوم الميتا
          </Btn>
        </Card>
      </div>

      {issues.length ? (
        <Card>
          <h2 className="mb-3 font-bold text-navy">ملاحظات سريعة</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {issues.slice(0, 8).map((i) => (
              <li key={i.key} className="rounded-xl bg-cream px-3 py-2 text-sm">
                <button type="button" className="font-semibold text-navy" onClick={() => { setTab(i.kind); setOpen(i.key); }}>
                  {i.name}
                </button>
                <p className="text-xs text-muted">{i.list.join(" · ")}</p>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ["core", "صفحات الموقع"],
              ["page", "صفحات مخصصة"],
              ["post", "المدونة"],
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
          <input className={inputCls + " max-w-xs"} placeholder="بحث..." value={q} onChange={(e) => setQ(e.target.value)} />
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={onlyIssues} onChange={(e) => setOnlyIssues(e.target.checked)} />
            المشاكل فقط
          </label>
        </div>

        <div className="grid gap-4">
          {visible.map((r) => {
            const expanded = open === r.key;
            return (
              <div key={r.key} className="rounded-2xl border border-navy/8 p-4">
                <button type="button" className="flex w-full items-start justify-between gap-3 text-start" onClick={() => setOpen(expanded ? null : r.key)}>
                  <div>
                    <p className="text-xs text-gold-dark">{r.path}</p>
                    <p className="font-bold text-navy">{r.title || r.name}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-muted">{r.desc || "بدون وصف"}</p>
                  </div>
                  <Badge tone={titleScore(r.title) >= 70 && descScore(r.desc) >= 70 ? "green" : "gold"}>
                    {Math.round((titleScore(r.title) + descScore(r.desc)) / 2)}
                  </Badge>
                </button>
                {expanded ? (
                  <div className="mt-4 grid gap-4 lg:grid-cols-2">
                    <div className="space-y-3">
                      <Field label="عنوان السيو">
                        <input className={inputCls} value={r.title} onChange={(e) => write(r, e.target.value, r.desc)} />
                      </Field>
                      <Meter value={r.title.length} min={50} max={60} label="الطول المثالي للعنوان 50–60" />
                      <Field label="وصف الميتا">
                        <textarea className={inputCls + " min-h-24"} value={r.desc} onChange={(e) => write(r, r.title, e.target.value)} />
                      </Field>
                      <Meter value={r.desc.length} min={120} max={155} label="الطول المثالي للوصف 120–155" />
                      <Btn
                        variant="ghost"
                        onClick={() => {
                          const a = autoSeo(r.title || r.name, r.desc, seo.titleSuffix, seo.defaultDesc);
                          write(r, a.t, a.d);
                          pushToast({ title: "وُلّد سيو هذه الصفحة", type: "success" });
                        }}
                      >
                        توليد لهذه الصفحة
                      </Btn>
                    </div>
                    <div>
                      <p className="mb-2 text-xs font-semibold text-muted">معاينة جوجل</p>
                      <Serp url={`${state.settings.siteUrl}${r.path}`} title={r.title} desc={r.desc} />
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </Card>
    </Shell>
  );
}

function seoCoreTitle(core: { path: string; title: string }[]) {
  return core.find((c) => c.path === "/")?.title || "تنوير";
}
