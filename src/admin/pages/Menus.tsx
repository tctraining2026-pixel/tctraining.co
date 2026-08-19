import { useState } from "react";
import { Link } from "react-router-dom";
import { CORE_LINKS, LOC_LABEL, countItems, hydrateMenu, newItem, pageLinks } from "../cms/menuModel";
import { useAdmin } from "../context";
import type { Menu, MenuItem, MenuLocation } from "../types";
import { Badge, Btn, Card, Field, Shell, Stat, inputCls } from "../ui";

function ItemRow({
  item,
  depth,
  onChange,
  onRemove,
  onMove,
  catalog,
}: {
  item: MenuItem;
  depth: number;
  onChange: (next: MenuItem) => void;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
  catalog: { url: string; labelAr: string; labelEn: string; group: string }[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className={depth ? "ms-6 border-s-2 border-gold/40 ps-3" : ""}>
      <div className="mb-2 rounded-xl bg-cream px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="text-xs text-muted" onClick={() => onMove(-1)}>
            ↑
          </button>
          <button type="button" className="text-xs text-muted" onClick={() => onMove(1)}>
            ↓
          </button>
          <input
            className={inputCls + " min-w-36 flex-1"}
            value={item.labelAr}
            onChange={(e) => onChange({ ...item, labelAr: e.target.value, label: e.target.value })}
            placeholder="عربي"
          />
          <input
            className={inputCls + " min-w-36 flex-1"}
            value={item.labelEn}
            onChange={(e) => onChange({ ...item, labelEn: e.target.value })}
            placeholder="English"
          />
          <input
            className={inputCls + " min-w-40 flex-1"}
            value={item.url}
            onChange={(e) => onChange({ ...item, url: e.target.value })}
            placeholder="/path"
          />
          <button type="button" className="text-xs font-semibold text-navy" onClick={() => setOpen((v) => !v)}>
            {open ? "أقل" : "تفاصيل"}
          </button>
          <button type="button" className="text-xs text-red-700" onClick={onRemove}>
            حذف
          </button>
        </div>
        {open ? (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field label="اختيار مسار جاهز">
              <select
                className={inputCls}
                value={catalog.some((c) => c.url === item.url) ? item.url : ""}
                onChange={(e) => {
                  const hit = catalog.find((c) => c.url === e.target.value);
                  if (!hit) return;
                  onChange({ ...item, url: hit.url, labelAr: item.labelAr || hit.labelAr, labelEn: item.labelEn || hit.labelEn, label: item.labelAr || hit.labelAr });
                }}
              >
                <option value="">— مخصص —</option>
                {catalog.map((c) => (
                  <option key={c.group + c.url} value={c.url}>
                    {c.group} · {c.labelAr}
                  </option>
                ))}
              </select>
            </Field>
            <div className="flex flex-wrap items-center gap-4 self-end pb-1 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={item.visible} onChange={(e) => onChange({ ...item, visible: e.target.checked })} />
                ظاهر
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={item.target === "_blank"}
                  onChange={(e) => onChange({ ...item, target: e.target.checked ? "_blank" : "_self" })}
                />
                تبويب جديد
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={Boolean(item.highlight)} onChange={(e) => onChange({ ...item, highlight: e.target.checked })} />
                تمييز ذهبي
              </label>
            </div>
            {depth === 0 ? (
              <div className="sm:col-span-2">
                <Btn
                  variant="ghost"
                  onClick={() => onChange({ ...item, children: [...(item.children ?? []), newItem({ labelAr: "فرعي", labelEn: "Child", url: "/" })] })}
                >
                  إضافة رابط فرعي
                </Btn>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
      {(item.children ?? []).map((child, i) => (
        <ItemRow
          key={child.id}
          item={child}
          depth={depth + 1}
          catalog={catalog}
          onChange={(next) =>
            onChange({
              ...item,
              children: (item.children ?? []).map((c) => (c.id === child.id ? next : c)),
            })
          }
          onRemove={() => onChange({ ...item, children: (item.children ?? []).filter((c) => c.id !== child.id) })}
          onMove={(dir) => {
            const kids = [...(item.children ?? [])];
            const j = i + dir;
            if (j < 0 || j >= kids.length) return;
            const [row] = kids.splice(i, 1);
            kids.splice(j, 0, row);
            onChange({ ...item, children: kids });
          }}
        />
      ))}
    </div>
  );
}

export function MenusPage() {
  const { state, patch, pushToast } = useAdmin();
  const menus = state.menus.map((m) => hydrateMenu(m));
  const [sel, setSel] = useState(menus[0]?.id ?? "");
  const current = menus.find((m) => m.id === sel) ?? null;
  const catalog = [...CORE_LINKS, ...pageLinks(state.pages)];
  const itemN = menus.reduce((n, m) => n + countItems(m.items), 0);
  const liveN = menus.filter((m) => m.enabled).length;

  const setMenu = (id: string, fn: (m: Menu) => void) =>
    patch((s) => {
      const row = s.menus.find((m) => m.id === id);
      if (row) {
        const hydrated = hydrateMenu(row);
        fn(hydrated);
        Object.assign(row, hydrated);
      }
      return s;
    });

  const addMenu = (location: MenuLocation) => {
    const id = `m-${Math.random().toString(36).slice(2, 9)}`;
    patch((s) => {
      s.menus.push({ id, name: LOC_LABEL[location], location, enabled: true, items: [] });
      return s;
    });
    setSel(id);
    pushToast({ title: "أُنشئت قائمة", type: "success" });
  };

  return (
    <Shell
      title="القوائم"
      subtitle="تحكم كامل في روابط الرأس والتذييل والجوال — عربي/إنجليزي وقوائم فرعية تظهر فورًا"
      actions={
        <div className="flex flex-wrap gap-2">
          <Link to="/" className="rounded-xl border border-navy/15 bg-white px-4 py-2 text-sm font-semibold text-navy">
            عرض الموقع
          </Link>
          <Btn
            onClick={() => {
              pushToast({ title: "حُفظت القوائم", type: "success" });
            }}
          >
            حفظ
          </Btn>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="القوائم" value={menus.length} hint={`${liveN} مفعّلة`} />
        <Stat label="الروابط" value={itemN} />
        <Stat label="الرأس" value={menus.find((m) => m.location === "header" && m.enabled)?.items.filter((i) => i.visible).length ?? 0} />
        <Stat label="صفحات قابلة للربط" value={catalog.length} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Card className="h-fit space-y-2">
          {menus.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSel(m.id)}
              className={`w-full rounded-xl px-3 py-2 text-right ${sel === m.id ? "bg-navy text-white" : "bg-cream text-navy"}`}
            >
              <span className="block text-sm font-semibold">{m.name}</span>
              <span className={`block text-[11px] ${sel === m.id ? "text-gold" : "text-muted"}`}>
                {LOC_LABEL[m.location]} · {countItems(m.items)} · {m.enabled ? "ظاهر" : "متوقف"}
              </span>
            </button>
          ))}
          <div className="flex flex-wrap gap-1 pt-2">
            {(Object.keys(LOC_LABEL) as MenuLocation[]).map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => addMenu(loc)}
                className="rounded-lg bg-white px-2 py-1 text-[11px] font-semibold text-navy ring-1 ring-navy/10"
              >
                + {LOC_LABEL[loc]}
              </button>
            ))}
          </div>
        </Card>

        {current ? (
          <div className="space-y-4">
            <Card className="grid gap-4 sm:grid-cols-3">
              <Field label="اسم القائمة">
                <input className={inputCls} value={current.name} onChange={(e) => setMenu(current.id, (m) => (m.name = e.target.value))} />
              </Field>
              <Field label="الموضع">
                <select
                  className={inputCls}
                  value={current.location}
                  onChange={(e) => setMenu(current.id, (m) => (m.location = e.target.value as MenuLocation))}
                >
                  {(Object.keys(LOC_LABEL) as MenuLocation[]).map((loc) => (
                    <option key={loc} value={loc}>
                      {LOC_LABEL[loc]}
                    </option>
                  ))}
                </select>
              </Field>
              <label className="flex items-center gap-2 self-end pb-2 text-sm">
                <input type="checkbox" checked={current.enabled} onChange={(e) => setMenu(current.id, (m) => (m.enabled = e.target.checked))} />
                تفعيل على الموقع
              </label>
            </Card>

            <Card className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold text-navy">الروابط</h2>
                <div className="flex flex-wrap gap-2">
                  <Btn variant="ghost" onClick={() => setMenu(current.id, (m) => m.items.push(newItem()))}>
                    رابط مخصص
                  </Btn>
                  <Btn
                    variant="danger"
                    onClick={() => {
                      patch((s) => {
                        s.menus = s.menus.filter((x) => x.id !== current.id);
                        return s;
                      });
                      setSel(menus.find((m) => m.id !== current.id)?.id ?? "");
                    }}
                  >
                    حذف القائمة
                  </Btn>
                </div>
              </div>
              <p className="text-xs text-muted">أضف من صفحات الموقع أو اكتب مسارًا حرًا. اسحب الترتيب بالأسهم. الروابط الفرعية تظهر كقائمة منسدلة في الرأس.</p>
              <div className="flex flex-wrap gap-2">
                {CORE_LINKS.map((c) => (
                  <button
                    key={c.url}
                    type="button"
                    onClick={() => setMenu(current.id, (m) => m.items.push(newItem({ url: c.url, labelAr: c.labelAr, labelEn: c.labelEn, label: c.labelAr })))}
                    className="rounded-lg bg-cream px-2 py-1 text-[11px] font-semibold text-navy"
                  >
                    + {c.labelAr}
                  </button>
                ))}
                {pageLinks(state.pages).map((c) => (
                  <button
                    key={c.url}
                    type="button"
                    onClick={() => setMenu(current.id, (m) => m.items.push(newItem({ url: c.url, labelAr: c.labelAr, labelEn: c.labelEn, label: c.labelAr })))}
                    className="rounded-lg bg-gold/20 px-2 py-1 text-[11px] font-semibold text-navy"
                  >
                    + {c.labelAr}
                  </button>
                ))}
              </div>
              {current.items.map((item, i) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  depth={0}
                  catalog={catalog}
                  onChange={(next) =>
                    setMenu(current.id, (m) => {
                      m.items = m.items.map((x) => (x.id === item.id ? next : x));
                    })
                  }
                  onRemove={() => setMenu(current.id, (m) => (m.items = m.items.filter((x) => x.id !== item.id)))}
                  onMove={(dir) =>
                    setMenu(current.id, (m) => {
                      const j = i + dir;
                      if (j < 0 || j >= m.items.length) return;
                      const next = [...m.items];
                      const [row] = next.splice(i, 1);
                      next.splice(j, 0, row);
                      m.items = next;
                    })
                  }
                />
              ))}
            </Card>

            <Card>
              <p className="mb-3 text-sm font-semibold text-navy">معاينة سريعة</p>
              <div className="flex flex-wrap gap-2">
                {current.items
                  .filter((i) => i.visible)
                  .map((i) => (
                    <Badge key={i.id} tone={i.highlight ? "gold" : "navy"}>
                      {i.labelAr}
                      {i.children?.length ? ` ▾${i.children.length}` : ""}
                    </Badge>
                  ))}
              </div>
              <p className="mt-3 text-xs text-muted">
                الموضع «{LOC_LABEL[current.location]}» يظهر على الموقع العام فور الحفظ. قائمة الجوال إن كانت فارغة تستخدم قائمة الرأس.
              </p>
            </Card>
          </div>
        ) : (
          <Card>
            <p className="text-sm text-muted">أنشئ قائمة للبدء.</p>
          </Card>
        )}
      </div>
    </Shell>
  );
}
