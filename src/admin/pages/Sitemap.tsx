import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAdmin } from "../context";
import { Badge, Btn, Card, Field, Shell, Stat, inputCls } from "../ui";

type Entry = {
  path: string;
  name: string;
  type: "أساسية" | "مدونة" | "مخصصة" | "إضافية";
  lastmod: string;
  changefreq: string;
  priority: string;
};

function toXml(site: string, entries: Entry[]) {
  const loc = (p: string) => `${site.replace(/\/$/, "")}${p.startsWith("/") ? p : `/${p}`}`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (e) => `  <url>
    <loc>${loc(e.path)}</loc>
    <lastmod>${e.lastmod}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>`;
}

export function SitemapPage() {
  const { state, patch, pushToast } = useAdmin();
  const opt = state.settings.sitemap;
  const site = state.settings.siteUrl.replace(/\/$/, "");
  const today = new Date().toISOString().slice(0, 10);
  const [q, setQ] = useState("");
  const [type, setType] = useState<"الكل" | Entry["type"]>("الكل");
  const [extra, setExtra] = useState("");

  const entries = useMemo(() => {
    const list: Entry[] = [];
    if (opt.includeCore) {
      state.settings.seoCore.forEach((c) => {
        list.push({
          path: c.path,
          name: c.name,
          type: "أساسية",
          lastmod: today,
          changefreq: opt.freqCore,
          priority: c.path === "/" ? "1.0" : "0.8",
        });
      });
    }
    if (opt.includeBlog) {
      state.posts
        .filter((p) => p.published)
        .forEach((p) => {
          list.push({
            path: `/blog/${p.slug}`,
            name: p.title,
            type: "مدونة",
            lastmod: (p.createdAt || today).slice(0, 10),
            changefreq: opt.freqBlog,
            priority: "0.6",
          });
        });
    }
    if (opt.includePages) {
      state.pages
        .filter((p) => p.published)
        .forEach((p) => {
          list.push({
            path: `/p/${p.slug}`,
            name: p.title,
            type: "مخصصة",
            lastmod: (p.updatedAt || today).slice(0, 10),
            changefreq: opt.freqPages,
            priority: "0.5",
          });
        });
    }
    opt.extra.forEach((p) => {
      const path = p.startsWith("/") ? p : `/${p}`;
      list.push({ path, name: path, type: "إضافية", lastmod: today, changefreq: "monthly", priority: "0.4" });
    });
    const seen = new Set<string>();
    return list.filter((e) => {
      if (seen.has(e.path)) return false;
      seen.add(e.path);
      return true;
    });
  }, [state, opt, today]);

  const visible = entries.filter((e) => {
    if (type !== "الكل" && e.type !== type) return false;
    if (q.trim() && !`${e.name} ${e.path}`.includes(q.trim())) return false;
    return true;
  });

  const xml = toXml(site, entries);
  const inRobots = state.settings.robots.toLowerCase().includes("sitemap:");
  const robotsMatch = state.settings.robots.includes(`${site}/sitemap.xml`);
  const drafts = state.pages.filter((p) => !p.published).length + state.posts.filter((p) => !p.published).length;
  const dups = entries.length !== new Set(entries.map((e) => e.path)).size;

  const download = () => {
    const blob = new Blob([xml], { type: "application/xml;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "sitemap.xml";
    a.click();
    pushToast({ title: "تم تنزيل sitemap.xml", type: "success" });
  };

  return (
    <Shell
      title="خريطة الموقع"
      subtitle="توليد تلقائي من الصفحات المنشورة مع أولوية وتكرار وحدف المسودات"
      actions={
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/robots" className="rounded-xl border border-navy/15 bg-white px-4 py-2 text-sm font-semibold text-navy">
            Robots
          </Link>
          <Link to="/admin/seo" className="rounded-xl border border-navy/15 bg-white px-4 py-2 text-sm font-semibold text-navy">
            السيو
          </Link>
          <Btn onClick={download}>تنزيل sitemap.xml</Btn>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="الروابط" value={entries.length} hint={`${visible.length} ظاهر`} />
        <Stat label="أساسية" value={entries.filter((e) => e.type === "أساسية").length} />
        <Stat label="مدونة" value={entries.filter((e) => e.type === "مدونة").length} />
        <Stat label="مخصصة / إضافية" value={entries.filter((e) => e.type === "مخصصة" || e.type === "إضافية").length} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="font-bold text-navy">ما يُضمَّن</h2>
          {(
            [
              ["includeCore", "صفحات الموقع الأساسية"],
              ["includeBlog", "مقالات المدونة المنشورة"],
              ["includePages", "الصفحات المخصصة المنشورة"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={opt[key]}
                onChange={(e) =>
                  patch((s) => {
                    s.settings.sitemap[key] = e.target.checked;
                    return s;
                  })
                }
              />
              {label}
            </label>
          ))}
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="تكرار الأساسية">
              <select
                className={inputCls}
                value={opt.freqCore}
                onChange={(e) =>
                  patch((s) => {
                    s.settings.sitemap.freqCore = e.target.value;
                    return s;
                  })
                }
              >
                {["daily", "weekly", "monthly"].map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="تكرار المدونة">
              <select
                className={inputCls}
                value={opt.freqBlog}
                onChange={(e) =>
                  patch((s) => {
                    s.settings.sitemap.freqBlog = e.target.value;
                    return s;
                  })
                }
              >
                {["daily", "weekly", "monthly"].map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="تكرار المخصصة">
              <select
                className={inputCls}
                value={opt.freqPages}
                onChange={(e) =>
                  patch((s) => {
                    s.settings.sitemap.freqPages = e.target.value;
                    return s;
                  })
                }
              >
                {["weekly", "monthly", "yearly"].map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="flex gap-2">
            <input className={inputCls} placeholder="/programs/custom" value={extra} onChange={(e) => setExtra(e.target.value)} />
            <Btn
              variant="ghost"
              onClick={() => {
                if (!extra.trim()) return;
                patch((s) => {
                  s.settings.sitemap.extra = [...new Set([...s.settings.sitemap.extra, extra.trim()])];
                  return s;
                });
                setExtra("");
              }}
            >
              إضافة مسار
            </Btn>
          </div>
          <div className="flex flex-wrap gap-2">
            {opt.extra.map((p) => (
              <button
                key={p}
                type="button"
                className="rounded-full bg-navy px-3 py-1 text-xs text-cream"
                onClick={() =>
                  patch((s) => {
                    s.settings.sitemap.extra = s.settings.sitemap.extra.filter((x) => x !== p);
                    return s;
                  })
                }
              >
                {p} ×
              </button>
            ))}
          </div>
        </Card>

        <Card className="space-y-2">
          <h2 className="mb-2 font-bold text-navy">فحص الخريطة</h2>
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between">
              <span>مذكورة في robots.txt</span>
              <Badge tone={inRobots ? "green" : "gold"}>{inRobots ? "نعم" : "أضف السطر"}</Badge>
            </li>
            <li className="flex justify-between">
              <span>الرابط يطابق الموقع</span>
              <Badge tone={robotsMatch ? "green" : "gold"}>{robotsMatch ? "مطابق" : "راجع"}</Badge>
            </li>
            <li className="flex justify-between">
              <span>تكرار مسارات</span>
              <Badge tone={dups ? "red" : "green"}>{dups ? "يوجد" : "لا يوجد"}</Badge>
            </li>
            <li className="flex justify-between">
              <span>مسودات مستبعدة</span>
              <Badge tone="navy">{drafts}</Badge>
            </li>
          </ul>
          <p className="pt-2 text-xs text-muted">
            عند النشر ضع الملف على {site}/sitemap.xml وحدّث سطر Sitemap في Robots.
          </p>
        </Card>
      </div>

      <Card>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <input className={inputCls + " max-w-xs"} placeholder="بحث في الروابط..." value={q} onChange={(e) => setQ(e.target.value)} />
          {(["الكل", "أساسية", "مدونة", "مخصصة", "إضافية"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${type === t ? "bg-navy text-white" : "bg-cream text-navy"}`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="text-muted">
              <tr>
                <th className="pb-2 text-start">الاسم</th>
                <th className="pb-2 text-start">المسار</th>
                <th className="pb-2 text-start">النوع</th>
                <th className="pb-2 text-start">التحديث</th>
                <th className="pb-2 text-start">التكرار</th>
                <th className="pb-2 text-start">الأولوية</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((e) => (
                <tr key={e.path} className="border-t border-navy/8">
                  <td className="py-2 font-medium text-navy">{e.name}</td>
                  <td className="font-mono text-xs">{e.path}</td>
                  <td>
                    <Badge tone={e.type === "أساسية" ? "navy" : e.type === "مدونة" ? "gold" : "muted"}>{e.type}</Badge>
                  </td>
                  <td>{e.lastmod}</td>
                  <td>{e.changefreq}</td>
                  <td className="font-semibold text-gold-dark">{e.priority}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <div className="mb-3 flex flex-wrap justify-between gap-2">
          <h2 className="font-bold text-navy">معاينة XML</h2>
          <Btn
            variant="ghost"
            onClick={() => {
              void navigator.clipboard.writeText(xml);
              pushToast({ title: "نُسخ sitemap.xml", type: "success" });
            }}
          >
            نسخ
          </Btn>
        </div>
        <pre className="max-h-[420px] overflow-auto rounded-xl bg-navy p-4 text-[11px] leading-5 text-cream">{xml}</pre>
      </Card>
    </Shell>
  );
}
