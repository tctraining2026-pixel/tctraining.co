import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { builtinTemplates } from "../cms/catalog";
import { PageBuilder } from "../cms/PageBuilder";
import { cloneBlocks, hydratePage, pageFromTemplate } from "../cms/model";
import { useAdmin } from "../context";
import type { CmsPage, PageTemplateDef } from "../types";
import { Badge, Btn, Card, Field, Shell, Stat, inputCls } from "../ui";

export function PagesAdmin() {
  const { state, patch, pushToast } = useAdmin();
  const [params, setParams] = useSearchParams();
  const editId = params.get("edit");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | "live" | "draft">("all");
  const [tab, setTab] = useState<"build" | "meta" | "seo">("build");

  const pages = state.pages.map((p) => hydratePage(p));
  const current = pages.find((p) => p.id === editId) ?? null;

  const list = useMemo(() => {
    return pages.filter((p) => {
      if (status === "live" && !p.published) return false;
      if (status === "draft" && p.published) return false;
      if (q.trim() && !`${p.title} ${p.slug} ${p.template}`.includes(q.trim())) return false;
      return true;
    });
  }, [pages, q, status]);

  const setPage = (next: CmsPage) =>
    patch((s) => {
      const i = s.pages.findIndex((p) => p.id === next.id);
      const row = { ...next, updatedAt: new Date().toISOString(), content: next.blocks.find((b) => b.type === "rich")?.data.html ?? next.content };
      if (i >= 0) s.pages[i] = row;
      else s.pages.unshift(row);
      return s;
    });

  const open = (id: string) => setParams({ edit: id });
  const close = () => setParams({});

  const createFrom = (tpl: PageTemplateDef) => {
    const slug = `${tpl.id}-${Math.random().toString(36).slice(2, 5)}`;
    const page = pageFromTemplate(tpl.id, tpl.name, tpl.blocks, tpl.theme, slug);
    setPage(page);
    open(page.id);
    pushToast({ title: `أُنشئت من قالب ${tpl.name}`, type: "success" });
  };

  const saveAsTemplate = () => {
    if (!current) return;
    patch((s) => {
      s.pageTemplates.unshift({
        id: `ct-${Date.now().toString(36)}`,
        name: current.title,
        desc: "قالب محفوظ من صفحة",
        category: "مخصص",
        blocks: cloneBlocks(current.blocks),
        theme: { ...current.theme },
      });
      return s;
    });
    pushToast({ title: "حُفظ كقالب في مكتبة القوالب", type: "success" });
  };

  if (current) {
    return (
      <Shell
        title={current.title || "بدون عنوان"}
        subtitle={`/p/${current.slug} · ${current.blocks.length} مكعّب · تخصيص مباشر على الصفحة`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Btn variant="ghost" onClick={close}>
              رجوع
            </Btn>
            <Btn variant="ghost" onClick={saveAsTemplate}>
              حفظ كقالب
            </Btn>
            <Btn
              onClick={() => {
                setPage(current);
                pushToast({ title: "حُفظت الصفحة", type: "success" });
              }}
            >
              حفظ
            </Btn>
          </div>
        }
      >
        <Card className="flex flex-wrap gap-2">
          {(
            [
              ["build", "البناء المباشر"],
              ["meta", "الصفحة"],
              ["seo", "السيو"],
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
          <label className="ms-auto flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={current.published}
              onChange={(e) => setPage({ ...current, published: e.target.checked })}
            />
            منشور
          </label>
        </Card>

        {tab === "build" ? <PageBuilder page={current} onChange={setPage} /> : null}

        {tab === "meta" ? (
          <Card className="grid gap-4 sm:grid-cols-2">
            <Field label="العنوان">
              <input className={inputCls} value={current.title} onChange={(e) => setPage({ ...current, title: e.target.value })} />
            </Field>
            <Field label="المسار /p/">
              <input className={inputCls} value={current.slug} onChange={(e) => setPage({ ...current, slug: e.target.value.replace(/^\//, "") })} />
            </Field>
            <Field label="مقتطف">
              <input className={inputCls} value={current.excerpt ?? ""} onChange={(e) => setPage({ ...current, excerpt: e.target.value })} />
            </Field>
            <Field label="صورة الغلاف">
              <input className={inputCls} value={current.cover ?? ""} onChange={(e) => setPage({ ...current, cover: e.target.value })} />
            </Field>
            <Field label="عرض الصفحة">
              <select
                className={inputCls}
                value={current.theme.width}
                onChange={(e) => setPage({ ...current, theme: { ...current.theme, width: e.target.value as CmsPage["theme"]["width"] } })}
              >
                <option value="narrow">ضيّق</option>
                <option value="normal">عادي</option>
                <option value="wide">عريض</option>
              </select>
            </Field>
            <Field label="نمط البطل">
              <select
                className={inputCls}
                value={current.theme.hero}
                onChange={(e) => setPage({ ...current, theme: { ...current.theme, hero: e.target.value as CmsPage["theme"]["hero"] } })}
              >
                <option value="navy">كحلي</option>
                <option value="cream">كريمي</option>
                <option value="split">صورة overlay</option>
              </select>
            </Field>
            <Field label="الكثافة">
              <select
                className={inputCls}
                value={current.theme.density}
                onChange={(e) => setPage({ ...current, theme: { ...current.theme, density: e.target.value as CmsPage["theme"]["density"] } })}
              >
                <option value="compact">مضغوط</option>
                <option value="normal">عادي</option>
                <option value="relaxed">مريح</option>
              </select>
            </Field>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={Boolean(current.featured)} onChange={(e) => setPage({ ...current, featured: e.target.checked })} />
              تمييز في القائمة
            </label>
          </Card>
        ) : null}

        {tab === "seo" ? (
          <Card className="space-y-4">
            <Field label="عنوان السيو">
              <input className={inputCls} value={current.seoTitle} onChange={(e) => setPage({ ...current, seoTitle: e.target.value })} />
            </Field>
            <Field label="وصف السيو">
              <textarea className={inputCls + " min-h-20"} value={current.seoDesc} onChange={(e) => setPage({ ...current, seoDesc: e.target.value })} />
            </Field>
            <p className="text-xs text-muted">{(current.seoDesc || "").length} حرفًا — الأفضل بين 70 و155.</p>
          </Card>
        ) : null}
      </Shell>
    );
  }

  return (
    <Shell
      title="الصفحات"
      subtitle="أنشئ من قالب ثم خصّص مباشرة على الصفحة — المكعّبات تُنشر على /p/المسار"
      actions={
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/templates" className="rounded-xl border border-navy/15 bg-white px-4 py-2 text-sm font-semibold text-navy">
            مكتبة القوالب
          </Link>
          <Btn onClick={() => createFrom(builtinTemplates()[0])}>صفحة فارغة</Btn>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="الكل" value={pages.length} />
        <Stat label="منشور" value={pages.filter((p) => p.published).length} />
        <Stat label="مسودات" value={pages.filter((p) => !p.published).length} />
      </div>
      <Card className="grid gap-3 sm:grid-cols-3">
        <input className={inputCls} placeholder="بحث..." value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
          <option value="all">كل الحالات</option>
          <option value="live">منشور</option>
          <option value="draft">مسودة</option>
        </select>
        <p className="self-center text-xs text-muted">{list.length} صفحة</p>
      </Card>
      <Card className="p-0">
        <ul className="divide-y divide-navy/8">
          {list.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div>
                <p className="font-semibold text-navy">{p.title}</p>
                <p className="text-xs text-muted">
                  /p/{p.slug} · {p.template} · {p.blocks.length} مكعّب
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={p.published ? "green" : "muted"}>{p.published ? "منشور" : "مسودة"}</Badge>
                {p.published ? (
                  <Link to={`/p/${p.slug}`} className="text-xs font-semibold text-navy underline">
                    عرض
                  </Link>
                ) : null}
                <Btn variant="ghost" onClick={() => open(p.id)}>
                  تخصيص
                </Btn>
                <Btn
                  variant="ghost"
                  onClick={() => {
                    const copy = hydratePage({
                      ...p,
                      id: `p-${Math.random().toString(36).slice(2, 9)}`,
                      title: `${p.title} (نسخة)`,
                      slug: `${p.slug}-copy`,
                      published: false,
                      blocks: cloneBlocks(p.blocks),
                      theme: { ...p.theme },
                    });
                    setPage(copy);
                    pushToast({ title: "نُسخت الصفحة", type: "success" });
                  }}
                >
                  نسخ
                </Btn>
                <Btn
                  variant="danger"
                  onClick={() =>
                    patch((s) => {
                      s.pages = s.pages.filter((x) => x.id !== p.id);
                      return s;
                    })
                  }
                >
                  حذف
                </Btn>
              </div>
            </li>
          ))}
        </ul>
      </Card>
      <Card>
        <p className="mb-3 text-sm font-semibold text-navy">ابدأ من قالب</p>
        <div className="flex flex-wrap gap-2">
          {builtinTemplates()
            .slice(0, 8)
            .map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => createFrom(t)}
                className="rounded-xl bg-cream px-3 py-2 text-xs font-semibold text-navy"
              >
                {t.name}
              </button>
            ))}
          <Link to="/admin/templates" className="rounded-xl px-3 py-2 text-xs font-semibold text-gold-dark">
            كل القوالب ←
          </Link>
        </div>
      </Card>
    </Shell>
  );
}
