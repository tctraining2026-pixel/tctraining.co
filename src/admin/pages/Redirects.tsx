import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAdmin } from "../context";
import { uid } from "../store";
import { Badge, Btn, Card, Empty, Field, Shell, Stat, inputCls } from "../ui";
import type { Redirect } from "../types";

function norm(path: string) {
  const p = path.trim() || "/";
  return p.startsWith("/") ? p : `/${p}`;
}

function follow(list: Redirect[], start: string) {
  const chain = [start];
  let cur = start;
  for (let i = 0; i < 8; i++) {
    const hit = list.find((r) => r.active !== false && r.from === cur);
    if (!hit) return { chain, end: cur, loop: false, found: chain.length > 1 };
    if (chain.includes(hit.to)) return { chain: [...chain, hit.to], end: hit.to, loop: true, found: true };
    chain.push(hit.to);
    cur = hit.to;
  }
  return { chain, end: cur, loop: true, found: true };
}

function issuesOf(list: Redirect[]) {
  const out: { id: string; text: string; level: "warn" | "err" }[] = [];
  const froms = new Map<string, number>();
  list.forEach((r) => {
    if (r.from === r.to) out.push({ id: r.id, text: `${r.from} يحوّل إلى نفسه`, level: "err" });
    if (!r.from.startsWith("/") || !r.to.startsWith("/")) out.push({ id: r.id, text: `${r.from} يجب أن يبدأ بـ /`, level: "warn" });
    froms.set(r.from, (froms.get(r.from) ?? 0) + 1);
    const f = follow(list, r.from);
    if (f.loop) out.push({ id: r.id, text: `حلقة: ${f.chain.join(" → ")}`, level: "err" });
  });
  froms.forEach((n, p) => {
    if (n > 1) out.push({ id: p, text: `تكرار لنفس المصدر ${p}`, level: "err" });
  });
  return out;
}

export function RedirectsPage() {
  const { state, patch, pushToast } = useAdmin();
  const [q, setQ] = useState("");
  const [code, setCode] = useState<"all" | 301 | 302>("all");
  const [test, setTest] = useState("/ksa");
  const [draft, setDraft] = useState<Omit<Redirect, "id">>({
    from: "",
    to: "/",
    code: 301,
    active: true,
    hits: 0,
    note: "",
  });

  const list = state.redirects;
  const filtered = useMemo(() => {
    return list.filter((r) => {
      if (code !== "all" && r.code !== code) return false;
      if (q.trim() && !`${r.from} ${r.to} ${r.note ?? ""}`.includes(q.trim())) return false;
      return true;
    });
  }, [list, q, code]);

  const issues = issuesOf(list);
  const testRes = follow(list, norm(test));
  const hits = list.reduce((a, r) => a + (r.hits ?? 0), 0);

  const add = () => {
    const from = norm(draft.from);
    const to = norm(draft.to);
    if (!draft.from.trim()) {
      pushToast({ title: "أدخل المسار المصدر", type: "warning" });
      return;
    }
    if (from === to) {
      pushToast({ title: "المصدر والهدف متطابقان", type: "warning" });
      return;
    }
    if (list.some((r) => r.from === from)) {
      pushToast({ title: "هذا المصدر موجود مسبقًا", type: "warning" });
      return;
    }
    patch((s) => {
      s.redirects.unshift({ ...draft, id: uid("r"), from, to, hits: 0 });
      return s;
    });
    setDraft({ from: "", to: "/", code: 301, active: true, hits: 0, note: "" });
    pushToast({ title: "أُضيف التحويل", type: "success" });
  };

  const csv = ["من,إلى,الرمز,نشط,الزيارات,ملاحظة", ...list.map((r) => [r.from, r.to, r.code, r.active !== false, r.hits ?? 0, r.note ?? ""].join(","))].join("\n");

  return (
    <Shell
      title="تحويل الروابط"
      subtitle="301 دائم و 302 مؤقت — مع كشف الحلقات وتجربة المسار"
      actions={
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/sitemap" className="rounded-xl border border-navy/15 bg-white px-4 py-2 text-sm font-semibold text-navy">
            Sitemap
          </Link>
          <Btn
            variant="ghost"
            onClick={() => {
              const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
              const a = document.createElement("a");
              a.href = URL.createObjectURL(blob);
              a.download = "tanweer-redirects.csv";
              a.click();
            }}
          >
            تصدير CSV
          </Btn>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="التحويلات" value={list.length} hint={`${list.filter((r) => r.active !== false).length} نشط`} />
        <Stat label="301 دائم" value={list.filter((r) => r.code === 301).length} />
        <Stat label="302 مؤقت" value={list.filter((r) => r.code === 302).length} />
        <Stat label="مرات التحويل" value={hits} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="font-bold text-navy">تحويل جديد</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="من">
              <input className={inputCls} placeholder="/old-path" value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} />
            </Field>
            <Field label="إلى">
              <input className={inputCls} placeholder="/contact" value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} />
            </Field>
            <Field label="النوع">
              <select
                className={inputCls}
                value={draft.code}
                onChange={(e) => setDraft({ ...draft, code: Number(e.target.value) as 301 | 302 })}
              >
                <option value={301}>301 دائم</option>
                <option value={302}>302 مؤقت</option>
              </select>
            </Field>
            <Field label="ملاحظة">
              <input className={inputCls} value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} />
            </Field>
          </div>
          <Btn onClick={add}>إضافة التحويل</Btn>
        </Card>

        <Card className="space-y-3">
          <h2 className="font-bold text-navy">تجربة مسار</h2>
          <Field label="أدخل مسارًا كما يكتبه الزائر">
            <input className={inputCls} value={test} onChange={(e) => setTest(e.target.value)} />
          </Field>
          <div className="rounded-xl bg-cream px-4 py-3 text-sm">
            <p className="font-semibold text-navy">{testRes.chain.join(" ← ")}</p>
            <p className="mt-1 text-xs text-muted">
              {testRes.loop ? "حلقة مكتشفة — صحّح التحويل." : testRes.found ? `الوجهة النهائية: ${testRes.end}` : "لا تحويل لهذا المسار."}
            </p>
          </div>
          <Btn
            variant="ghost"
            onClick={() => {
              const hit = list.find((r) => r.from === norm(test) && r.active !== false);
              if (!hit) {
                pushToast({ title: "لا تحويل مطابق", type: "warning" });
                return;
              }
              patch((s) => {
                const x = s.redirects.find((i) => i.id === hit.id);
                if (x) x.hits = (x.hits ?? 0) + 1;
                return s;
              });
              pushToast({ title: `سيُحوَّل إلى ${hit.to}`, type: "success" });
            }}
          >
            محاكاة زيارة
          </Btn>
        </Card>
      </div>

      {issues.length ? (
        <Card>
          <h2 className="mb-3 font-bold text-navy">ملاحظات الفحص</h2>
          <ul className="space-y-2">
            {issues.map((i) => (
              <li key={i.id + i.text} className="flex items-center justify-between rounded-xl bg-cream px-3 py-2 text-sm">
                <span>{i.text}</span>
                <Badge tone={i.level === "err" ? "red" : "gold"}>{i.level === "err" ? "خطأ" : "تنبيه"}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      ) : (
        <Card>
          <p className="text-sm text-navy">لا حلقات ولا تكرار — قائمة التحويلات سليمة.</p>
        </Card>
      )}

      <Card>
        <div className="mb-3 flex flex-wrap gap-2">
          <input className={inputCls + " max-w-xs"} placeholder="بحث..." value={q} onChange={(e) => setQ(e.target.value)} />
          {(["all", 301, 302] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCode(c)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${code === c ? "bg-navy text-white" : "bg-cream text-navy"}`}
            >
              {c === "all" ? "الكل" : c}
            </button>
          ))}
        </div>
        {filtered.length === 0 ? <Empty text="لا تحويلات مطابقة" /> : null}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-sm">
            <thead className="text-muted">
              <tr>
                <th className="pb-2 text-start">من</th>
                <th className="pb-2 text-start">إلى</th>
                <th className="pb-2 text-start">الرمز</th>
                <th className="pb-2 text-start">الزيارات</th>
                <th className="pb-2 text-start">ملاحظة</th>
                <th className="pb-2 text-start">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-t border-navy/8">
                  <td className="py-2">
                    <input
                      className={inputCls}
                      value={r.from}
                      onChange={(e) =>
                        patch((s) => {
                          const x = s.redirects.find((i) => i.id === r.id);
                          if (x) x.from = norm(e.target.value);
                          return s;
                        })
                      }
                    />
                  </td>
                  <td>
                    <input
                      className={inputCls}
                      value={r.to}
                      onChange={(e) =>
                        patch((s) => {
                          const x = s.redirects.find((i) => i.id === r.id);
                          if (x) x.to = norm(e.target.value);
                          return s;
                        })
                      }
                    />
                  </td>
                  <td>
                    <select
                      className={inputCls}
                      value={r.code}
                      onChange={(e) =>
                        patch((s) => {
                          const x = s.redirects.find((i) => i.id === r.id);
                          if (x) x.code = Number(e.target.value) as 301 | 302;
                          return s;
                        })
                      }
                    >
                      <option value={301}>301</option>
                      <option value={302}>302</option>
                    </select>
                  </td>
                  <td>{r.hits ?? 0}</td>
                  <td>
                    <input
                      className={inputCls}
                      value={r.note ?? ""}
                      onChange={(e) =>
                        patch((s) => {
                          const x = s.redirects.find((i) => i.id === r.id);
                          if (x) x.note = e.target.value;
                          return s;
                        })
                      }
                    />
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      <Btn
                        variant="ghost"
                        onClick={() =>
                          patch((s) => {
                            const x = s.redirects.find((i) => i.id === r.id);
                            if (x) x.active = x.active === false;
                            return s;
                          })
                        }
                      >
                        {r.active === false ? "تفعيل" : "إيقاف"}
                      </Btn>
                      <Btn
                        variant="danger"
                        onClick={() =>
                          patch((s) => {
                            s.redirects = s.redirects.filter((i) => i.id !== r.id);
                            return s;
                          })
                        }
                      >
                        حذف
                      </Btn>
                    </div>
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
