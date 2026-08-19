import { useState } from "react";
import { Link } from "react-router-dom";
import type { BlockData, BlockType, CmsPage, PageBlock, TextPair } from "../types";
import { Badge, Btn, Card, Field, inputCls } from "../ui";
import { BlockRender } from "./BlockRender";
import { BLOCK_META, emptyBlock } from "./model";

const types = Object.keys(BLOCK_META) as BlockType[];

function PairsEditor({
  items,
  onChange,
  left = "العنوان",
  right = "الوصف",
}: {
  items: TextPair[];
  onChange: (items: TextPair[]) => void;
  left?: string;
  right?: string;
}) {
  return (
    <div className="space-y-2">
      {items.map((it, i) => (
        <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2">
          <input
            className={inputCls}
            placeholder={left}
            value={it.t}
            onChange={(e) => onChange(items.map((x, j) => (j === i ? { ...x, t: e.target.value } : x)))}
          />
          <input
            className={inputCls}
            placeholder={right}
            value={it.d}
            onChange={(e) => onChange(items.map((x, j) => (j === i ? { ...x, d: e.target.value } : x)))}
          />
          <button type="button" className="text-xs text-red-700" onClick={() => onChange(items.filter((_, j) => j !== i))}>
            حذف
          </button>
        </div>
      ))}
      <Btn variant="ghost" onClick={() => onChange([...items, { t: "", d: "" }])}>
        سطر جديد
      </Btn>
    </div>
  );
}

function Inspector({ block, onChange }: { block: PageBlock; onChange: (data: BlockData) => void }) {
  const d = block.data;
  const set = (patch: Partial<BlockData>) => onChange({ ...d, ...patch });
  const meta = BLOCK_META[block.type];

  return (
    <div className="space-y-3">
      <p className="text-sm font-bold text-navy">{meta.name}</p>
      <p className="text-xs text-muted">{meta.hint} — انقر النص في المعاينة لتعديله مباشرة.</p>
      {block.type === "hero" || block.type === "cta" || block.type === "contact" || block.type === "split" || block.type === "faq" || block.type === "steps" || block.type === "list" || block.type === "cards" || block.type === "video" ? (
        <Field label="العنوان">
          {block.type === "hero" ? (
            <input className={inputCls + " mb-2"} value={d.kicker ?? ""} onChange={(e) => set({ kicker: e.target.value })} placeholder="سطر صغير" />
          ) : null}
          <input className={inputCls} value={d.title ?? ""} onChange={(e) => set({ title: e.target.value })} />
        </Field>
      ) : null}
      {block.type === "hero" || block.type === "cta" || block.type === "contact" ? (
        <Field label="المقدمة">
          <textarea className={inputCls + " min-h-16"} value={d.lead ?? ""} onChange={(e) => set({ lead: e.target.value })} />
        </Field>
      ) : null}
      {block.type === "quote" ? (
        <>
          <Field label="الاقتباس">
            <textarea className={inputCls + " min-h-20"} value={d.title ?? ""} onChange={(e) => set({ title: e.target.value })} />
          </Field>
          <Field label="القائل">
            <input className={inputCls} value={d.by ?? ""} onChange={(e) => set({ by: e.target.value })} />
          </Field>
        </>
      ) : null}
      {block.type === "rich" ? (
        <Field label="HTML">
          <textarea className={inputCls + " min-h-40 font-mono text-xs"} value={d.html ?? ""} onChange={(e) => set({ html: e.target.value })} />
        </Field>
      ) : null}
      {block.type === "split" ? (
        <>
          <Field label="النص">
            <textarea className={inputCls + " min-h-20"} value={d.body ?? ""} onChange={(e) => set({ body: e.target.value })} />
          </Field>
          <Field label="الصورة">
            <input className={inputCls} value={d.src ?? ""} onChange={(e) => set({ src: e.target.value })} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={Boolean(d.flip)} onChange={(e) => set({ flip: e.target.checked })} />
            عكس الاتجاه
          </label>
        </>
      ) : null}
      {block.type === "hero" || block.type === "cta" ? (
        <div className="grid grid-cols-2 gap-2">
          <Field label="نص الزر">
            <input className={inputCls} value={d.cta ?? ""} onChange={(e) => set({ cta: e.target.value })} />
          </Field>
          <Field label="الرابط">
            <input className={inputCls} value={d.href ?? ""} onChange={(e) => set({ href: e.target.value })} />
          </Field>
        </div>
      ) : null}
      {block.type === "image" ? (
        <>
          <Field label="مسار الصورة">
            <input className={inputCls} value={d.src ?? ""} onChange={(e) => set({ src: e.target.value })} />
          </Field>
          <Field label="النص البديل">
            <input className={inputCls} value={d.alt ?? ""} onChange={(e) => set({ alt: e.target.value })} />
          </Field>
          <Field label="التعليق">
            <input className={inputCls} value={d.caption ?? ""} onChange={(e) => set({ caption: e.target.value })} />
          </Field>
        </>
      ) : null}
      {block.type === "gallery" ? (
        <Field label="صور (سطر لكل مسار)">
          <textarea
            className={inputCls + " min-h-24 font-mono text-xs"}
            value={(d.images ?? []).join("\n")}
            onChange={(e) => set({ images: e.target.value.split("\n").map((x) => x.trim()).filter(Boolean) })}
          />
        </Field>
      ) : null}
      {block.type === "video" ? (
        <Field label="رابط التضمين">
          <input className={inputCls} value={d.href ?? ""} onChange={(e) => set({ href: e.target.value })} placeholder="https://www.youtube.com/embed/..." />
        </Field>
      ) : null}
      {block.type === "divider" ? (
        <Field label="النمط">
          <select className={inputCls} value={d.style ?? "line"} onChange={(e) => set({ style: e.target.value })}>
            <option value="line">خط ذهبي</option>
            <option value="space">مسافة فقط</option>
          </select>
        </Field>
      ) : null}
      {block.type === "stats" || block.type === "cards" || block.type === "faq" || block.type === "steps" || block.type === "list" ? (
        <PairsEditor
          items={d.items ?? []}
          onChange={(items) => set({ items })}
          left={block.type === "stats" ? "الرقم" : block.type === "faq" ? "السؤال" : "العنوان"}
          right={block.type === "list" ? "تفصيل اختياري" : "الوصف"}
        />
      ) : null}
    </div>
  );
}

export function PageBuilder({
  page,
  onChange,
}: {
  page: CmsPage;
  onChange: (page: CmsPage) => void;
}) {
  const [sel, setSel] = useState<string | null>(page.blocks[0]?.id ?? null);
  const [live, setLive] = useState(true);
  const current = page.blocks.find((b) => b.id === sel);

  const setBlocks = (blocks: PageBlock[]) => onChange({ ...page, blocks });
  const move = (id: string, dir: -1 | 1) => {
    const i = page.blocks.findIndex((b) => b.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= page.blocks.length) return;
    const next = [...page.blocks];
    const [row] = next.splice(i, 1);
    next.splice(j, 0, row);
    setBlocks(next);
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[220px_1fr_300px]">
      <Card className="h-fit space-y-2">
        <p className="text-sm font-bold text-navy">إضافة مكعّب</p>
        <div className="grid grid-cols-1 gap-1">
          {types.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                const b = emptyBlock(t);
                const i = page.blocks.findIndex((x) => x.id === sel);
                const next = [...page.blocks];
                next.splice(i >= 0 ? i + 1 : next.length, 0, b);
                setBlocks(next);
                setSel(b.id);
              }}
              className="rounded-xl bg-cream px-3 py-2 text-right text-xs font-semibold text-navy hover:bg-gold/20"
            >
              {BLOCK_META[t].name}
            </button>
          ))}
        </div>
      </Card>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLive((v) => !v)}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${live ? "bg-navy text-white" : "bg-cream text-navy"}`}
          >
            {live ? "تحرير مباشر على الصفحة" : "معاينة فقط"}
          </button>
          <Badge tone="gold">{page.blocks.length} مكعّب</Badge>
          {page.published ? (
            <Link to={`/p/${page.slug}`} className="text-xs font-semibold text-navy underline">
              فتح على الموقع
            </Link>
          ) : null}
        </div>
        <div className="overflow-hidden rounded-2xl border border-navy/10 bg-paper">
          {page.blocks.length === 0 ? <p className="p-10 text-center text-sm text-muted">أضف مكعّبًا من القائمة</p> : null}
          {page.blocks.map((b) => (
            <div key={b.id} className={`relative ${sel === b.id ? "ring-2 ring-gold" : ""}`}>
              <div className="absolute start-2 top-2 z-10 flex flex-wrap gap-1">
                <button type="button" className="rounded bg-navy/90 px-2 py-0.5 text-[10px] text-white" onClick={() => setSel(b.id)}>
                  {BLOCK_META[b.type].name}
                </button>
                <button type="button" className="rounded bg-white/90 px-1.5 text-[10px]" onClick={() => move(b.id, -1)}>
                  ↑
                </button>
                <button type="button" className="rounded bg-white/90 px-1.5 text-[10px]" onClick={() => move(b.id, 1)}>
                  ↓
                </button>
                <button
                  type="button"
                  className="rounded bg-white/90 px-1.5 text-[10px]"
                  onClick={() => setBlocks(page.blocks.map((x) => (x.id === b.id ? { ...x, hidden: !x.hidden } : x)))}
                >
                  {b.hidden ? "إظهار" : "إخفاء"}
                </button>
                <button
                  type="button"
                  className="rounded bg-white/90 px-1.5 text-[10px]"
                  onClick={() => {
                    const copy = { ...b, id: `b-${Math.random().toString(36).slice(2, 9)}`, data: structuredClone(b.data) };
                    const i = page.blocks.findIndex((x) => x.id === b.id);
                    const next = [...page.blocks];
                    next.splice(i + 1, 0, copy);
                    setBlocks(next);
                    setSel(copy.id);
                  }}
                >
                  نسخ
                </button>
                <button type="button" className="rounded bg-red-600 px-1.5 text-[10px] text-white" onClick={() => setBlocks(page.blocks.filter((x) => x.id !== b.id))}>
                  حذف
                </button>
              </div>
              <BlockRender
                block={b}
                theme={page.theme}
                editable={live}
                onPatch={(data) =>
                  setBlocks(page.blocks.map((x) => (x.id === b.id ? { ...x, data: { ...x.data, ...data } } : x)))
                }
              />
            </div>
          ))}
        </div>
      </div>

      <Card className="h-fit space-y-4">
        {current ? (
          <Inspector
            block={current}
            onChange={(data) => setBlocks(page.blocks.map((x) => (x.id === current.id ? { ...x, data } : x)))}
          />
        ) : (
          <p className="text-sm text-muted">اختر مكعّبًا لتخصيص حقوله.</p>
        )}
      </Card>
    </div>
  );
}
