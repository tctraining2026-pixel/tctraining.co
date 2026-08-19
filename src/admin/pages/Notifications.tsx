import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { NOTICE_CHANNEL_LABEL, NOTICE_TYPE_LABEL, noticeTone } from "../cms/noticeModel";
import { useAdmin } from "../context";
import { Badge, Btn, Card, Dropzone, Empty, Field, Shell, Stat, inputCls } from "../ui";
import type { Notice } from "../types";

const typeLabel = NOTICE_TYPE_LABEL;
const channelLabel = NOTICE_CHANNEL_LABEL;
const typeTone = noticeTone;

const templates: Array<Omit<Notice, "id" | "at" | "read">> = [
  {
    title: "مقال جديد نُشر",
    body: "تم نشر مقال في مدونة تنوير وهو جاهز للمراجعة.",
    type: "success",
    channel: "content",
    image: "/brand/hero-1.png",
    link: "/admin/blog",
    detail: "راجع المقال من المدونة ثم ثبّت وسمه إن لزم.",
  },
  {
    title: "تذكرة بانتظار الرد",
    body: "وصلت تذكرة جديدة من جهة مهتمة ببرامج تنوير.",
    type: "info",
    channel: "ticket",
    image: "/brand/logo.png",
    link: "/admin/tickets",
  },
  {
    title: "مراجعة السيو",
    body: "هناك صفحات تحتاج وصفًا أقصر من 155 حرفًا.",
    type: "warning",
    channel: "system",
    link: "/admin/seo",
  },
];

type Filter = "all" | "unread" | Notice["type"];

export function NotificationsPage() {
  const { state, patch, notify, pushToast } = useAdmin();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const pref = state.settings.noticesPref;
  const [filter, setFilter] = useState<Filter>("all");
  const [channel, setChannel] = useState<"all" | NonNullable<Notice["channel"]>>("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Omit<Notice, "id" | "at" | "read">>({
    title: "",
    body: "",
    type: "info",
    channel: "system",
    image: "/brand/logo.png",
    link: "",
    detail: "",
  });
  const detailId = params.get("open");
  const focused = state.notices.find((n) => n.id === detailId) ?? null;

  const unread = state.notices.filter((n) => !n.read).length;
  const list = useMemo(() => {
    return state.notices.filter((n) => {
      if (filter === "unread" && n.read) return false;
      if (filter !== "all" && filter !== "unread" && n.type !== filter) return false;
      if (channel !== "all" && (n.channel ?? "system") !== channel) return false;
      if (q.trim() && !`${n.title} ${n.body}`.includes(q.trim())) return false;
      return true;
    });
  }, [state.notices, filter, channel, q]);

  const send = () => {
    if (!draft.title.trim() || !draft.body.trim()) {
      pushToast({ title: "أكمل العنوان والنص", type: "warning" });
      return;
    }
    notify(draft);
    setDraft({ title: "", body: "", type: "info", channel: "system", image: "/brand/logo.png", link: "", detail: "" });
    setOpen(false);
  };

  const markRead = (id: string) =>
    patch((s) => {
      const x = s.notices.find((i) => i.id === id);
      if (x) x.read = true;
      return s;
    });

  const openNotice = (n: Notice) => {
    markRead(n.id);
    if (n.link) nav(n.link);
    else setParams({ open: n.id });
  };

  return (
    <Shell
      title="نظام الإشعارات"
      subtitle="إشعارات مع صور وقنوات، بدون إرسال تلقائي أثناء التطوير"
      actions={
        <div className="flex flex-wrap gap-2">
          <Btn
            variant="ghost"
            onClick={() =>
              patch((s) => {
                s.notices.forEach((n) => {
                  n.read = true;
                });
                return s;
              })
            }
          >
            تعليم الكل كمقروء
          </Btn>
          <Btn onClick={() => setOpen((v) => !v)}>{open ? "إغلاق الإنشاء" : "إنشاء إشعار"}</Btn>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="الإجمالي" value={state.notices.length} />
        <Stat label="غير مقروء" value={unread} hint={unread ? "يحتاج متابعة" : "الكل مقروء"} />
        <Stat label="نجاح" value={state.notices.filter((n) => n.type === "success").length} />
        <Stat label="تنبيه / خطأ" value={state.notices.filter((n) => n.type === "warning" || n.type === "error").length} />
      </div>

      {open ? (
        <Card className="space-y-4">
          <h2 className="font-bold text-navy">إنشاء إشعار</h2>
          <div className="flex flex-wrap gap-2">
            {templates.map((t) => (
              <button
                key={t.title}
                type="button"
                onClick={() => setDraft(t)}
                className="rounded-xl bg-cream px-3 py-1.5 text-xs font-semibold text-navy"
              >
                قالب: {t.title}
              </button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="العنوان">
              <input className={inputCls} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            </Field>
            <Field label="النوع">
              <select
                className={inputCls}
                value={draft.type}
                onChange={(e) => setDraft({ ...draft, type: e.target.value as Notice["type"] })}
              >
                {Object.entries(typeLabel).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="القناة">
              <select
                className={inputCls}
                value={draft.channel}
                onChange={(e) => setDraft({ ...draft, channel: e.target.value as Notice["channel"] })}
              >
                {Object.entries(channelLabel).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="رابط داخلي (اختياري)">
              <input className={inputCls} value={draft.link ?? ""} onChange={(e) => setDraft({ ...draft, link: e.target.value })} />
            </Field>
          </div>
          <Field label="النص">
            <textarea className={inputCls + " min-h-24"} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
          </Field>
          <Field label="تفاصيل إضافية (تظهر عند فتح الإشعار)">
            <textarea className={inputCls + " min-h-20"} value={draft.detail ?? ""} onChange={(e) => setDraft({ ...draft, detail: e.target.value })} />
          </Field>
          <div className="flex flex-wrap gap-2">
            {["/brand/logo.png", "/brand/hero-1.png", "/brand/hero-2.png", "/brand/hero-3.png"].map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setDraft({ ...draft, image: src })}
                className={`overflow-hidden rounded-xl border-2 ${draft.image === src ? "border-gold" : "border-transparent"}`}
              >
                <img src={src} alt="" className="h-14 w-14 object-cover" />
              </button>
            ))}
          </div>
          <Dropzone
            label="أو اسحب صورة للإشعار"
            onFiles={(files) => {
              const f = files[0];
              if (!f) return;
              const r = new FileReader();
              r.onload = () => setDraft({ ...draft, image: String(r.result) });
              r.readAsDataURL(f);
            }}
          />
          <Btn onClick={send}>إرسال الإشعار</Btn>
        </Card>
      ) : null}

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <input className={inputCls + " max-w-xs"} placeholder="بحث في الإشعارات..." value={q} onChange={(e) => setQ(e.target.value)} />
          {(["all", "unread", "info", "success", "warning", "error"] as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                filter === f ? "bg-navy text-white" : "bg-cream text-navy"
              }`}
            >
              {f === "all" ? "الكل" : f === "unread" ? "غير مقروء" : typeLabel[f]}
            </button>
          ))}
          <select
            className={inputCls + " max-w-[140px]"}
            value={channel}
            onChange={(e) => setChannel(e.target.value as typeof channel)}
          >
            <option value="all">كل القنوات</option>
            {Object.entries(channelLabel).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </Card>

      <div className="grid gap-4">
        {list.length === 0 ? <Empty text="لا إشعارات مطابقة للتصفية" /> : null}
        {list.map((n) => (
          <Card key={n.id} className={`flex items-start gap-4 ${n.read ? "opacity-80" : "ring-1 ring-gold/30"}`}>
            <button type="button" onClick={() => openNotice(n)} className="flex min-w-0 flex-1 items-start gap-4 text-right">
              {n.image ? (
                <img src={n.image} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
              ) : (
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-cream text-gold">●</div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-navy">{n.title}</h3>
                  <Badge tone={typeTone(n.type)}>{typeLabel[n.type]}</Badge>
                  <Badge tone="muted">{channelLabel[n.channel ?? "system"]}</Badge>
                  {!n.read ? <Badge>جديد</Badge> : null}
                </div>
                <p className="mt-1 text-sm text-muted">{n.body}</p>
                <p className="mt-1 text-xs text-muted">{new Date(n.at).toLocaleString("ar-SA")}</p>
                <p className="mt-2 text-xs font-semibold text-gold-dark">{n.link ? "اضغط لفتح الصفحة المرتبطة" : "اضغط لعرض التفاصيل"}</p>
              </div>
            </button>
            <div className="flex shrink-0 flex-col gap-2">
              <Btn variant="ghost" onClick={() => setParams({ open: n.id })}>
                تفاصيل
              </Btn>
              {!n.read ? (
                <Btn variant="ghost" onClick={() => markRead(n.id)}>
                  مقروء
                </Btn>
              ) : null}
              <Btn
                variant="danger"
                onClick={() =>
                  patch((s) => {
                    s.notices = s.notices.filter((i) => i.id !== n.id);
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

      <div className="flex flex-wrap gap-2">
        <Btn
          variant="ghost"
          onClick={() =>
            patch((s) => {
              s.notices = s.notices.filter((n) => !n.read);
              return s;
            })
          }
        >
          مسح المقروء
        </Btn>
      </div>

      {focused ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/40 p-4" onClick={() => setParams({})}>
          <div className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
          <Card className="relative max-h-[90vh] space-y-4 overflow-y-auto">
            <button type="button" className="absolute end-4 top-4 text-xl text-muted" onClick={() => setParams({})}>
              ×
            </button>
            {focused.image ? <img src={focused.image} alt="" className="h-40 w-full rounded-xl object-cover" /> : null}
            <div className="flex flex-wrap gap-2">
              <Badge tone={typeTone(focused.type)}>{typeLabel[focused.type]}</Badge>
              <Badge tone="muted">{channelLabel[focused.channel ?? "system"]}</Badge>
            </div>
            <h2 className="text-xl font-bold text-navy">{focused.title}</h2>
            <p className="text-sm leading-7 text-ink">{focused.body}</p>
            {focused.detail ? <p className="rounded-xl bg-cream p-4 text-sm leading-7 text-navy">{focused.detail}</p> : null}
            <p className="text-xs text-muted">{new Date(focused.at).toLocaleString("ar-SA")}</p>
            <div className="flex flex-wrap gap-2">
              {focused.link ? (
                <Btn
                  onClick={() => {
                    markRead(focused.id);
                    nav(focused.link!);
                  }}
                >
                  فتح الصفحة المرتبطة
                </Btn>
              ) : null}
              <Btn variant="ghost" onClick={() => markRead(focused.id)}>
                تعليم مقروء
              </Btn>
              <Btn variant="ghost" onClick={() => setParams({})}>
                إغلاق
              </Btn>
            </div>
          </Card>
          </div>
        </div>
      ) : null}

      <Card className="space-y-3">
        <h2 className="font-bold text-navy">تفضيلات الإشعارات</h2>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={pref.toasts}
            onChange={(e) =>
              patch((s) => {
                s.settings.noticesPref.toasts = e.target.checked;
                return s;
              })
            }
          />
          إظهار نافذة منبثقة عند وصول إشعار
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={pref.digest}
            onChange={(e) =>
              patch((s) => {
                s.settings.noticesPref.digest = e.target.checked;
                return s;
              })
            }
          />
          ملخص يومي بالبريد (يُفعَّل بعد الربط)
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={pref.sound}
            onChange={(e) =>
              patch((s) => {
                s.settings.noticesPref.sound = e.target.checked;
                return s;
              })
            }
          />
          صوت تنبيه (متوقف افتراضيًا أثناء التطوير)
        </label>
        <p className="text-xs text-muted">لا تُرسل إشعارات حماية وهمية تلقائيًا. الإرسال يتم يدويًا من هذه الصفحة فقط.</p>
      </Card>
    </Shell>
  );
}
