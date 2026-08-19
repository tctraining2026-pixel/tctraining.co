import { useMemo, useState } from "react";
import { useAdmin } from "../context";
import {
  KIND_LABEL,
  LEVEL_LABEL,
  STATUS_LABEL,
  ago,
  lastDays,
  severityRank,
  type ErrorDraft,
} from "../errors";
import type { AppError, ErrorKind, ErrorLevel, ErrorStatus } from "../types";
import { Badge, Btn, Card, Empty, Field, Shell, Stat, inputCls } from "../ui";

type LevelFilter = "all" | ErrorLevel;
type KindFilter = "all" | ErrorKind;
type StatusFilter = "all" | ErrorStatus;
type SortKey = "new" | "freq" | "sev";

const samples: ErrorDraft[] = [
  {
    message: "TypeError: Cannot read properties of null (reading 'map')",
    source: "Services.tsx",
    kind: "js",
    level: "error",
    stack: "TypeError: Cannot read properties of null\n    at Services (Services.tsx:18:22)",
    line: 18,
    col: 22,
  },
  {
    message: "فشل جلب /api/visits — 503",
    source: "fetch",
    kind: "network",
    level: "warning",
    url: "/admin/analytics",
  },
  {
    message: "Promise rejected: timeout while saving draft",
    source: "unhandledrejection",
    kind: "promise",
    level: "error",
    stack: "Error: timeout while saving draft\n    at saveDraft (Content.tsx:90:11)",
  },
  {
    message: "محاولة دخول متكررة بعد القفل",
    source: "Security",
    kind: "security",
    level: "fatal",
    url: "/admin/login",
  },
];

function levelTone(level: ErrorLevel) {
  return level === "fatal" ? "red" : level === "error" ? "gold" : level === "warning" ? "navy" : "muted";
}

function statusTone(status: ErrorStatus) {
  return status === "open" ? "red" : status === "resolved" ? "green" : "muted";
}

export function ErrorsPage() {
  const { state, logError, patch, pushToast } = useAdmin();
  const pref = state.settings.errorsPref;
  const [q, setQ] = useState("");
  const [level, setLevel] = useState<LevelFilter>("all");
  const [kind, setKind] = useState<KindFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("open");
  const [env, setEnv] = useState<"all" | "public" | "admin">("all");
  const [sort, setSort] = useState<SortKey>("new");
  const [openId, setOpenId] = useState<string | null>(state.errors[0]?.id ?? null);
  const [ignoreDraft, setIgnoreDraft] = useState("");

  const openN = state.errors.filter((e) => e.status === "open").length;
  const fatalN = state.errors.filter((e) => e.level === "fatal" && e.status === "open").length;
  const dayN = state.errors.filter((e) => Date.now() - new Date(e.lastSeen).getTime() < 86400000).length;
  const repeats = state.errors.reduce((a, e) => a + Math.max(0, e.count - 1), 0);

  const days = lastDays(7);
  const dayCounts = days.map((d) => state.errors.filter((e) => e.lastSeen.slice(0, 10) === d || e.at.slice(0, 10) === d).length);
  const dayMax = Math.max(...dayCounts, 1);

  const list = useMemo(() => {
    const rows = state.errors.filter((e) => {
      if (level !== "all" && e.level !== level) return false;
      if (kind !== "all" && e.kind !== kind) return false;
      if (status !== "all" && e.status !== status) return false;
      if (env !== "all" && (e.env ?? "public") !== env) return false;
      if (q.trim()) {
        const hay = `${e.message} ${e.source} ${e.url ?? ""} ${e.note ?? ""} ${e.fingerprint}`.toLowerCase();
        if (!hay.includes(q.trim().toLowerCase())) return false;
      }
      return true;
    });
    rows.sort((a, b) => {
      if (sort === "freq") return b.count - a.count;
      if (sort === "sev") return severityRank(a.level) - severityRank(b.level) || +new Date(b.lastSeen) - +new Date(a.lastSeen);
      return +new Date(b.lastSeen) - +new Date(a.lastSeen);
    });
    return rows;
  }, [state.errors, q, level, kind, status, env, sort]);

  const current = state.errors.find((e) => e.id === openId) ?? list[0] ?? null;

  const update = (id: string, fn: (e: AppError) => void) =>
    patch((s) => {
      const row = s.errors.find((e) => e.id === id);
      if (row) fn(row);
      return s;
    });

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(list, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `tanweer-errors-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    pushToast({ title: "صُدّر السجل الظاهر", type: "success" });
  };

  const copy = async (text: string, title: string) => {
    try {
      await navigator.clipboard.writeText(text);
      pushToast({ title, type: "success" });
    } catch {
      pushToast({ title: "تعذّر النسخ", type: "warning" });
    }
  };

  return (
    <Shell
      title="راصد الأخطاء"
      subtitle="تجميع ذكي، تصنيف، تتبع التكرار، ومعالجة من لوحة واحدة"
      actions={
        <div className="flex flex-wrap gap-2">
          <Btn variant="ghost" onClick={exportJson}>
            تصدير JSON
          </Btn>
          <Btn
            variant="ghost"
            onClick={() => {
              patch((s) => {
                s.errors.forEach((e) => {
                  if (e.status === "open") e.status = "resolved";
                });
                return s;
              });
              pushToast({ title: "عُلّمت المفتوحة محلولة", type: "success" });
            }}
          >
            حلّ الكل
          </Btn>
          <Btn
            variant="danger"
            onClick={() => {
              const sample = samples[Math.floor(Math.random() * samples.length)];
              logError({ ...sample, kind: sample.kind ?? "sample", source: sample.source ?? "ErrorMonitor" });
            }}
          >
            محاكاة خطأ
          </Btn>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="مفتوحة" value={openN} hint={fatalN ? `${fatalN} حرج` : "لا أخطاء حرجة"} />
        <Stat label="آخر 24 ساعة" value={dayN} hint="حسب آخر ظهور" />
        <Stat label="تكرارات" value={repeats} hint="نفس البصمة تكررت" />
        <Stat label="المحفوظ" value={state.errors.length} hint={`الحد ${pref.maxKeep}`} />
      </div>

      <Card>
        <p className="mb-3 text-sm font-semibold text-navy">الاتجاه خلال 7 أيام</p>
        <div className="flex h-24 items-end gap-2">
          {days.map((d, i) => (
            <div key={d} className="flex flex-1 flex-col items-center gap-1">
              <div className="flex h-16 w-full items-end rounded-md bg-cream">
                <div
                  className="w-full rounded-md bg-navy"
                  style={{ height: `${Math.max(8, (dayCounts[i] / dayMax) * 100)}%` }}
                  title={`${dayCounts[i]}`}
                />
              </div>
              <span className="text-[10px] text-muted">{d.slice(8)}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="grid gap-3 lg:grid-cols-6">
        <input className={inputCls + " lg:col-span-2"} placeholder="بحث في الرسالة، المصدر، المسار..." value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)}>
          <option value="all">كل الحالات</option>
          <option value="open">مفتوح</option>
          <option value="resolved">محلول</option>
          <option value="ignored">متجاهل</option>
        </select>
        <select className={inputCls} value={level} onChange={(e) => setLevel(e.target.value as LevelFilter)}>
          <option value="all">كل المستويات</option>
          {(Object.keys(LEVEL_LABEL) as ErrorLevel[]).map((k) => (
            <option key={k} value={k}>
              {LEVEL_LABEL[k]}
            </option>
          ))}
        </select>
        <select className={inputCls} value={kind} onChange={(e) => setKind(e.target.value as KindFilter)}>
          <option value="all">كل الأنواع</option>
          {(Object.keys(KIND_LABEL) as ErrorKind[]).map((k) => (
            <option key={k} value={k}>
              {KIND_LABEL[k]}
            </option>
          ))}
        </select>
        <select className={inputCls} value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
          <option value="new">الأحدث</option>
          <option value="freq">الأكثر تكرارًا</option>
          <option value="sev">الأشد خطورة</option>
        </select>
        <div className="flex gap-2 lg:col-span-6">
          {(
            [
              ["all", "الكل"],
              ["public", "الموقع العام"],
              ["admin", "لوحة التحكم"],
            ] as const
          ).map(([k, l]) => (
            <button
              key={k}
              type="button"
              onClick={() => setEnv(k)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${env === k ? "bg-navy text-white" : "bg-cream text-navy"}`}
            >
              {l}
            </button>
          ))}
          <span className="ms-auto self-center text-xs text-muted">{list.length} نتيجة</span>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="p-0">
          {list.length === 0 ? <Empty text="لا أخطاء مطابقة للتصفية — النظام مستقر ضمن هذا النطاق" /> : null}
          <ul className="divide-y divide-navy/8">
            {list.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(e.id)}
                  className={`w-full px-5 py-4 text-right ${current?.id === e.id ? "bg-cream/80" : "hover:bg-cream/40"}`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={levelTone(e.level)}>{LEVEL_LABEL[e.level]}</Badge>
                    <Badge tone={statusTone(e.status)}>{STATUS_LABEL[e.status]}</Badge>
                    <Badge tone="muted">{KIND_LABEL[e.kind]}</Badge>
                    {e.count > 1 ? <Badge tone="navy">×{e.count}</Badge> : null}
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm font-semibold text-navy">{e.message}</p>
                  <p className="mt-1 text-xs text-muted">
                    {e.source}
                    {e.url ? ` · ${e.url}` : ""}
                    {e.line ? `:${e.line}` : ""} · {ago(e.lastSeen)}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="space-y-4">
          {!current ? (
            <Empty text="اختر خطأً من القائمة لعرض التفاصيل" />
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={levelTone(current.level)}>{LEVEL_LABEL[current.level]}</Badge>
                <Badge tone={statusTone(current.status)}>{STATUS_LABEL[current.status]}</Badge>
                <Badge tone="muted">{KIND_LABEL[current.kind]}</Badge>
                <Badge tone="navy">{current.env === "admin" ? "لوحة" : "عام"}</Badge>
              </div>
              <h2 className="text-lg font-bold leading-7 text-navy">{current.message}</h2>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-muted">المصدر</dt>
                  <dd className="font-medium text-navy">{current.source}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">المسار</dt>
                  <dd className="break-all font-medium text-navy">{current.url || "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">أول ظهور</dt>
                  <dd>{new Date(current.at).toLocaleString("ar-SA")}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">آخر ظهور</dt>
                  <dd>
                    {new Date(current.lastSeen).toLocaleString("ar-SA")} ({ago(current.lastSeen)})
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">التكرار</dt>
                  <dd>{current.count}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">الموضع</dt>
                  <dd>{current.line ? `${current.line}:${current.col ?? 0}` : "—"}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-muted">البصمة</dt>
                  <dd className="font-mono text-xs">{current.fingerprint}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-muted">المستخدم / الجلسة</dt>
                  <dd>{current.actor || "زائر"}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-muted">المتصفح</dt>
                  <dd className="break-all text-xs text-muted">{current.userAgent || "—"}</dd>
                </div>
              </dl>
              {current.stack ? (
                <pre className="max-h-40 overflow-auto rounded-xl bg-navy-deep p-3 text-[11px] leading-5 text-cream">
                  {current.stack}
                </pre>
              ) : (
                <p className="text-xs text-muted">لا يوجد تتبع مكدس محفوظ لهذا الحدث.</p>
              )}
              <Field label="ملاحظة المعالجة">
                <textarea
                  className={inputCls + " min-h-20"}
                  value={current.note ?? ""}
                  onChange={(e) =>
                    update(current.id, (row) => {
                      row.note = e.target.value;
                    })
                  }
                />
              </Field>
              <div className="flex flex-wrap gap-2">
                <Btn
                  onClick={() => {
                    update(current.id, (row) => {
                      row.status = "resolved";
                    });
                    pushToast({ title: "عُلّم محلولًا", type: "success" });
                  }}
                >
                  حلّ
                </Btn>
                <Btn
                  variant="ghost"
                  onClick={() => {
                    update(current.id, (row) => {
                      row.status = "open";
                    });
                  }}
                >
                  إعادة فتح
                </Btn>
                <Btn
                  variant="ghost"
                  onClick={() => {
                    update(current.id, (row) => {
                      row.status = "ignored";
                    });
                    pushToast({ title: "سيُتجاهل هذا النمط عند التكرار", type: "info" });
                  }}
                >
                  تجاهل
                </Btn>
                <Btn variant="ghost" onClick={() => copy(current.stack || current.message, "نُسخ للتشخيص")}>
                  نسخ التتبع
                </Btn>
                <Btn
                  variant="danger"
                  onClick={() => {
                    patch((s) => {
                      s.errors = s.errors.filter((e) => e.id !== current.id);
                      return s;
                    });
                    setOpenId(null);
                  }}
                >
                  حذف
                </Btn>
              </div>
            </>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="font-bold text-navy">إعداد الراصد</h2>
          {(
            [
              ["captureJs", "التقاط أخطاء جافاسكربت"],
              ["capturePromise", "التقاط الوعود المرفوضة"],
              ["captureResource", "التقاط فشل الصور والملفات"],
              ["toastOnNew", "تنبيه عند خطأ جديد"],
              ["toastOnRepeat", "تنبيه عند تكرار نفس الخطأ"],
            ] as const
          ).map(([k, l]) => (
            <label key={k} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={pref[k]}
                onChange={(e) =>
                  patch((s) => {
                    s.settings.errorsPref[k] = e.target.checked;
                    return s;
                  })
                }
              />
              {l}
            </label>
          ))}
          <Field label="أقصى عدد محفوظ">
            <input
              type="number"
              min={20}
              className={inputCls}
              value={pref.maxKeep}
              onChange={(e) =>
                patch((s) => {
                  s.settings.errorsPref.maxKeep = Number(e.target.value);
                  return s;
                })
              }
            />
          </Field>
        </Card>
        <Card className="space-y-3">
          <h2 className="font-bold text-navy">تجاهل رسائل معيّنة</h2>
          <p className="text-xs text-muted">إذا احتوت الرسالة هذا النص فلن تُسجَّل. مفيد لضوضاء المتصفح.</p>
          <div className="flex gap-2">
            <input className={inputCls} value={ignoreDraft} onChange={(e) => setIgnoreDraft(e.target.value)} placeholder="ResizeObserver" />
            <Btn
              onClick={() => {
                const v = ignoreDraft.trim();
                if (!v) return;
                patch((s) => {
                  if (!s.settings.errorsPref.ignoreContains.includes(v)) s.settings.errorsPref.ignoreContains.push(v);
                  return s;
                });
                setIgnoreDraft("");
              }}
            >
              إضافة
            </Btn>
          </div>
          <ul className="space-y-2">
            {pref.ignoreContains.map((item) => (
              <li key={item} className="flex items-center justify-between rounded-xl bg-cream px-3 py-2 text-sm">
                <span className="font-mono">{item}</span>
                <button
                  type="button"
                  className="text-xs text-red-700"
                  onClick={() =>
                    patch((s) => {
                      s.settings.errorsPref.ignoreContains = s.settings.errorsPref.ignoreContains.filter((x) => x !== item);
                      return s;
                    })
                  }
                >
                  حذف
                </button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2 pt-2">
            <Btn
              variant="ghost"
              onClick={() => {
                patch((s) => {
                  s.errors = s.errors.filter((e) => e.status !== "resolved");
                  return s;
                });
                pushToast({ title: "حُذفت المحلولة", type: "success" });
              }}
            >
              مسح المحلولة
            </Btn>
            <Btn
              variant="ghost"
              onClick={() =>
                patch((s) => {
                  s.errors = [];
                  return s;
                })
              }
            >
              مسح السجل كله
            </Btn>
          </div>
        </Card>
      </div>
    </Shell>
  );
}
