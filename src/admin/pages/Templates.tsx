import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { builtinTemplates, TEMPLATE_CATS } from "../cms/catalog";
import { BlockRender } from "../cms/BlockRender";
import { pageFromTemplate } from "../cms/model";
import { useAdmin } from "../context";
import type { PageTemplateDef } from "../types";
import { Badge, Btn, Card, Shell, Stat, inputCls } from "../ui";

export function TemplatesPage() {
  const { state, patch, pushToast } = useAdmin();
  const nav = useNavigate();
  const [cat, setCat] = useState("الكل");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const all: PageTemplateDef[] = [...builtinTemplates(), ...state.pageTemplates];
  const list = useMemo(() => {
    return all.filter((t) => {
      if (cat !== "الكل" && t.category !== cat) return false;
      if (q.trim() && !`${t.name} ${t.desc} ${t.category}`.includes(q.trim())) return false;
      return true;
    });
  }, [all, cat, q]);

  const current = all.find((t) => t.id === openId);

  const useTpl = (t: PageTemplateDef) => {
    const slug = `${t.id}-${Math.random().toString(36).slice(2, 5)}`;
    const page = pageFromTemplate(t.id, t.name, t.blocks, t.theme, slug);
    patch((s) => {
      s.pages.unshift(page);
      return s;
    });
    pushToast({ title: `أُنشئت صفحة من «${t.name}»`, type: "success" });
    nav(`/admin/pages?edit=${page.id}`);
  };

  return (
    <Shell
      title="مكتبة القوالب"
      subtitle={`${builtinTemplates().length} قالبًا جاهزًا + قوالبك المحفوظة — استخدم ثم خصّص مباشرة`}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="قوالب جاهزة" value={builtinTemplates().length} />
        <Stat label="قوالب محفوظة" value={state.pageTemplates.length} />
        <Stat label="المعروض" value={list.length} />
      </div>

      <Card className="flex flex-wrap gap-2">
        {TEMPLATE_CATS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${cat === c ? "bg-navy text-white" : "bg-cream text-navy"}`}
          >
            {c}
          </button>
        ))}
        <input className={inputCls + " max-w-xs"} placeholder="بحث..." value={q} onChange={(e) => setQ(e.target.value)} />
      </Card>

      {current ? (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-navy">{current.name}</h2>
              <p className="text-sm text-muted">
                {current.desc} · {current.blocks.length} مكعّب · {current.theme.width}
              </p>
            </div>
            <div className="flex gap-2">
              <Btn variant="ghost" onClick={() => setOpenId(null)}>
                إغلاق المعاينة
              </Btn>
              <Btn onClick={() => useTpl(current)}>استخدم هذا القالب</Btn>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-navy/10">
            {current.blocks.map((b) => (
              <BlockRender key={b.id} block={b} theme={current.theme} />
            ))}
          </div>
        </Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((t) => (
          <Card key={t.id} className="flex flex-col">
            <div className="mb-4 overflow-hidden rounded-xl bg-navy p-4 text-cream">
              <div className="h-1 w-12 bg-gold" />
              <p className="mt-3 line-clamp-2 text-sm font-bold">{t.blocks.find((b) => b.data.title)?.data.title || t.name}</p>
              <p className="mt-2 text-[11px] text-cream/60">{t.blocks.length} مكعّب</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={t.builtin ? "navy" : "gold"}>{t.category}</Badge>
              {!t.builtin ? <Badge tone="green">محفوظ</Badge> : null}
            </div>
            <h3 className="mt-3 font-bold text-navy">{t.name}</h3>
            <p className="mt-1 flex-1 text-sm text-muted">{t.desc}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Btn onClick={() => useTpl(t)}>استخدام</Btn>
              <Btn variant="ghost" onClick={() => setOpenId(t.id)}>
                معاينة
              </Btn>
              {!t.builtin ? (
                <Btn
                  variant="danger"
                  onClick={() =>
                    patch((s) => {
                      s.pageTemplates = s.pageTemplates.filter((x) => x.id !== t.id);
                      return s;
                    })
                  }
                >
                  حذف
                </Btn>
              ) : null}
            </div>
          </Card>
        ))}
      </div>
    </Shell>
  );
}
