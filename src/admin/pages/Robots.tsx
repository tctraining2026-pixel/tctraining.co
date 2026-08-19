import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAdmin } from "../context";
import { Badge, Btn, Card, Field, Shell, Stat, inputCls } from "../ui";

function buildRobots(opts: {
  agent: string;
  allowAll: boolean;
  disallow: string[];
  sitemap: string;
  crawlDelay?: string;
  extra?: string;
}) {
  const lines = [`User-agent: ${opts.agent || "*"}`];
  if (opts.allowAll) lines.push("Allow: /");
  opts.disallow.filter(Boolean).forEach((p) => lines.push(`Disallow: ${p.startsWith("/") ? p : `/${p}`}`));
  if (opts.crawlDelay) lines.push(`Crawl-delay: ${opts.crawlDelay}`);
  lines.push("");
  if (opts.sitemap) lines.push(`Sitemap: ${opts.sitemap}`);
  if (opts.extra?.trim()) {
    lines.push("");
    lines.push(opts.extra.trim());
  }
  return lines.join("\n");
}

function parseRobots(text: string) {
  const disallow: string[] = [];
  let agent = "*";
  let sitemap = "";
  let crawlDelay = "";
  let allowAll = false;
  text.split(/\r?\n/).forEach((line) => {
    const t = line.trim();
    if (/^user-agent:/i.test(t)) agent = t.split(":").slice(1).join(":").trim() || "*";
    if (/^allow:\s*\/\s*$/i.test(t)) allowAll = true;
    if (/^disallow:/i.test(t)) disallow.push(t.split(":").slice(1).join(":").trim());
    if (/^sitemap:/i.test(t)) sitemap = t.split(":").slice(1).join(":").trim();
    if (/^crawl-delay:/i.test(t)) crawlDelay = t.split(":").slice(1).join(":").trim();
  });
  return { agent, allowAll, disallow: disallow.filter(Boolean), sitemap, crawlDelay };
}

type Issue = { level: "ok" | "warn" | "err"; text: string };

function audit(text: string, siteUrl: string, indexable: boolean): Issue[] {
  const p = parseRobots(text);
  const issues: Issue[] = [];
  if (!/user-agent:/i.test(text)) issues.push({ level: "err", text: "لا يوجد User-agent" });
  if (!p.sitemap) issues.push({ level: "warn", text: "لا يوجد سطر Sitemap" });
  else if (siteUrl && !p.sitemap.startsWith(siteUrl)) issues.push({ level: "warn", text: "رابط الخريطة لا يطابق رابط الموقع" });
  if (!p.disallow.some((d) => d.startsWith("/admin"))) issues.push({ level: "warn", text: "لوحة التحكم /admin غير محظورة" });
  if (indexable && p.disallow.includes("/")) issues.push({ level: "warn", text: "الموقع محظور بالكامل بينما الفهرسة مسموحة في السيو" });
  if (!indexable && !p.disallow.includes("/")) issues.push({ level: "warn", text: "الفهرسة موقوفة في السيو لكن Robots يسمح بالزحف" });
  if (!text.trim()) issues.push({ level: "err", text: "الملف فارغ" });
  if (!issues.length) issues.push({ level: "ok", text: "الملف سليم وجاهز للنشر" });
  return issues;
}

const presets = {
  default: (site: string) =>
    buildRobots({ agent: "*", allowAll: true, disallow: ["/admin"], sitemap: `${site}/sitemap.xml` }),
  staging: (site: string) =>
    buildRobots({
      agent: "*",
      allowAll: false,
      disallow: ["/"],
      sitemap: `${site}/sitemap.xml`,
      extra: "# بيئة تطوير — لا تفهرس",
    }),
  strict: (site: string) =>
    buildRobots({
      agent: "*",
      allowAll: true,
      disallow: ["/admin", "/admin/", "/p/privacy"],
      sitemap: `${site}/sitemap.xml`,
    }),
};

export function RobotsPage() {
  const { state, patch, pushToast } = useAdmin();
  const text = state.settings.robots;
  const site = state.settings.siteUrl.replace(/\/$/, "");
  const parsed = useMemo(() => parseRobots(text), [text]);
  const issues = useMemo(() => audit(text, site, state.settings.seo.indexable), [text, site, state.settings.seo.indexable]);
  const [path, setPath] = useState("");
  const score = issues.every((i) => i.level === "ok") ? 100 : issues.some((i) => i.level === "err") ? 40 : 70;

  const setText = (robots: string) =>
    patch((s) => {
      s.settings.robots = robots;
      return s;
    });

  const applyParsed = (next: Partial<ReturnType<typeof parseRobots>>) => {
    const p = { ...parsed, ...next };
    setText(buildRobots({ ...p, sitemap: p.sitemap || `${site}/sitemap.xml` }));
  };

  const download = () => {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "robots.txt";
    a.click();
  };

  return (
    <Shell
      title="إعدادات Robots"
      subtitle="تحكّم بما يُسمح لمحركات البحث بزيارته — مع قوالب وفحص تلقائي"
      actions={
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/seo" className="rounded-xl border border-navy/15 bg-white px-4 py-2 text-sm font-semibold text-navy">
            السيو
          </Link>
          <Link to="/admin/sitemap" className="rounded-xl border border-navy/15 bg-white px-4 py-2 text-sm font-semibold text-navy">
            Sitemap
          </Link>
          <Btn
            onClick={() => {
              pushToast({ title: "حُفظ robots.txt", type: "success" });
            }}
          >
            حفظ
          </Btn>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="صحة الملف" value={`${score}%`} hint={issues[0]?.text} />
        <Stat label="المسارات المحظورة" value={parsed.disallow.length} />
        <Stat label="خريطة الموقع" value={parsed.sitemap ? "موجودة" : "ناقصة"} />
        <Stat label="الفهرسة" value={state.settings.seo.indexable ? "مسموحة" : "موقوفة"} />
      </div>

      <Card>
        <h2 className="mb-3 font-bold text-navy">قوالب جاهزة</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <button type="button" className="rounded-2xl border border-navy/10 bg-cream p-4 text-start" onClick={() => setText(presets.default(site))}>
            <p className="font-bold text-navy">إنتاج</p>
            <p className="mt-1 text-xs text-muted">السماح للموقع ومنع /admin</p>
          </button>
          <button type="button" className="rounded-2xl border border-navy/10 bg-cream p-4 text-start" onClick={() => setText(presets.strict(site))}>
            <p className="font-bold text-navy">مشدّد</p>
            <p className="mt-1 text-xs text-muted">حظر لوحة التحكم ومسارات قانونية مسودة</p>
          </button>
          <button type="button" className="rounded-2xl border border-navy/10 bg-cream p-4 text-start" onClick={() => setText(presets.staging(site))}>
            <p className="font-bold text-navy">تطوير / صيانة</p>
            <p className="mt-1 text-xs text-muted">منع الزحف بالكامل — مناسب للمحلي</p>
          </button>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <h2 className="font-bold text-navy">البناء السريع</h2>
          <Field label="وكيل الزحف">
            <select
              className={inputCls}
              value={parsed.agent}
              onChange={(e) => applyParsed({ agent: e.target.value })}
            >
              <option value="*">الكل (*)</option>
              <option value="Googlebot">Googlebot</option>
              <option value="Bingbot">Bingbot</option>
            </select>
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={parsed.allowAll} onChange={(e) => applyParsed({ allowAll: e.target.checked })} />
            السماح بجذر الموقع Allow: /
          </label>
          <Field label="رابط Sitemap">
            <input className={inputCls} value={parsed.sitemap} onChange={(e) => applyParsed({ sitemap: e.target.value })} />
          </Field>
          <Field label="تأخير الزحف (اختياري)">
            <input className={inputCls} placeholder="مثلاً 10" value={parsed.crawlDelay} onChange={(e) => applyParsed({ crawlDelay: e.target.value })} />
          </Field>
          <div>
            <p className="mb-2 text-sm font-medium text-navy">المسارات المحظورة</p>
            <div className="mb-2 flex flex-wrap gap-2">
              {parsed.disallow.map((d) => (
                <button
                  key={d}
                  type="button"
                  className="rounded-full bg-navy px-3 py-1 text-xs text-cream"
                  onClick={() => applyParsed({ disallow: parsed.disallow.filter((x) => x !== d) })}
                >
                  {d} ×
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input className={inputCls} placeholder="/admin" value={path} onChange={(e) => setPath(e.target.value)} />
              <Btn
                variant="ghost"
                onClick={() => {
                  if (!path.trim()) return;
                  applyParsed({ disallow: [...new Set([...parsed.disallow, path.trim()])] });
                  setPath("");
                }}
              >
                إضافة
              </Btn>
            </div>
            <div className="mt-2 flex flex-wrap gap-1">
              {["/admin", "/admin/", "/p/privacy"].map((p) => (
                <button
                  key={p}
                  type="button"
                  className="rounded-lg bg-cream px-2 py-1 text-[11px] text-navy"
                  onClick={() => applyParsed({ disallow: [...new Set([...parsed.disallow, p])] })}
                >
                  + {p}
                </button>
              ))}
            </div>
          </div>
        </Card>

        <Card className="space-y-3">
          <h2 className="font-bold text-navy">فحص الملف</h2>
          <ul className="space-y-2">
            {issues.map((i) => (
              <li key={i.text} className="flex items-center justify-between rounded-xl bg-cream px-3 py-2 text-sm">
                <span>{i.text}</span>
                <Badge tone={i.level === "ok" ? "green" : i.level === "err" ? "red" : "gold"}>
                  {i.level === "ok" ? "سليم" : i.level === "err" ? "خطأ" : "تنبيه"}
                </Badge>
              </li>
            ))}
          </ul>
          <div className="rounded-xl bg-navy p-4 text-cream">
            <p className="text-xs text-gold">كيف يراه Googlebot</p>
            <p className="mt-2 text-sm">
              {parsed.disallow.includes("/")
                ? "لن يفهرس أي صفحة."
                : parsed.disallow.some((d) => d.startsWith("/admin"))
                  ? "سيزحف الموقع العام ويتجاهل لوحة التحكم."
                  : "قد يحاول زيارة /admin إن وُجدت روابط مكشوفة."}
            </p>
          </div>
        </Card>
      </div>

      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-navy">المحرر</h2>
          <div className="flex gap-2">
            <Btn
              variant="ghost"
              onClick={() => {
                void navigator.clipboard.writeText(text);
                pushToast({ title: "نُسخ الملف", type: "success" });
              }}
            >
              نسخ
            </Btn>
            <Btn variant="ghost" onClick={download}>
              تنزيل robots.txt
            </Btn>
          </div>
        </div>
        <textarea
          className={inputCls + " min-h-64 font-mono text-xs leading-6"}
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
        />
        <p className="mt-2 text-xs text-muted">
          الملف العام الحالي في المشروع: <span className="font-mono">/robots.txt</span> — انسخ المحتوى إليه عند النشر.
        </p>
      </Card>
    </Shell>
  );
}
