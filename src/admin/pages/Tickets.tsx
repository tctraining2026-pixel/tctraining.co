import { useMemo, useState } from "react";
import { useAdmin } from "../context";
import { uid } from "../store";
import { Badge, Btn, Card, Empty, Field, Shell, Stat, inputCls } from "../ui";
import type { Ticket } from "../types";

const statusLabel = { open: "مفتوحة", pending: "قيد المتابعة", closed: "مغلقة" } as const;
const priorityLabel = { low: "منخفضة", normal: "عادية", high: "عالية" } as const;
const cats = ["برامج", "استشارة", "متابعة", "عام"];

function priTone(p: Ticket["priority"]) {
  return p === "high" ? "red" : p === "low" ? "muted" : "gold";
}

function ageHours(iso: string) {
  return Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 3600000));
}

export function TicketsPage() {
  const { state, session, patch, pushToast, notify } = useAdmin();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | Ticket["status"]>("all");
  const [pri, setPri] = useState<"all" | NonNullable<Ticket["priority"]>>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [draft, setDraft] = useState({
    subject: "",
    from: "",
    message: "",
    priority: "normal" as NonNullable<Ticket["priority"]>,
    category: "عام",
  });

  const list = useMemo(() => {
    return state.tickets.filter((t) => {
      if (status !== "all" && t.status !== status) return false;
      if (pri !== "all" && (t.priority ?? "normal") !== pri) return false;
      if (q.trim() && !`${t.subject} ${t.from} ${t.message} ${t.category ?? ""}`.includes(q.trim())) return false;
      return true;
    });
  }, [state.tickets, q, status, pri]);

  const current = state.tickets.find((t) => t.id === openId);
  const openN = state.tickets.filter((t) => t.status === "open").length;
  const highN = state.tickets.filter((t) => t.priority === "high" && t.status !== "closed").length;

  const create = () => {
    if (!draft.subject.trim() || !draft.message.trim()) {
      pushToast({ title: "أكمل الموضوع والنص", type: "warning" });
      return;
    }
    const id = uid("t");
    patch((s) => {
      s.tickets.unshift({
        id,
        subject: draft.subject,
        from: draft.from || "زائر",
        message: draft.message,
        status: "open",
        at: new Date().toISOString(),
        priority: draft.priority,
        category: draft.category,
        assignee: session?.id,
        replies: [],
      });
      return s;
    });
    notify({
      title: "تذكرة جديدة",
      body: draft.subject,
      type: "info",
      channel: "ticket",
      link: "/admin/tickets",
    });
    setDraft({ subject: "", from: "", message: "", priority: "normal", category: "عام" });
    setOpenId(id);
    pushToast({ title: "فُتحت التذكرة", type: "success" });
  };

  const update = (id: string, fn: (t: Ticket) => void) => {
    patch((s) => {
      const x = s.tickets.find((i) => i.id === id);
      if (x) fn(x);
      return s;
    });
  };

  const csv = [
    "الموضوع,المرسل,الحالة,الأولوية,القسم,التاريخ",
    ...state.tickets.map((t) =>
      [t.subject, t.from, statusLabel[t.status], priorityLabel[t.priority ?? "normal"], t.category ?? "", t.at].join(","),
    ),
  ].join("\n");

  return (
    <Shell
      title="نظام التذاكر"
      subtitle="قناة التواصل مع تنوير — أولوية، تعيين، وردود داخل التذكرة"
      actions={
        <Btn
          variant="ghost"
          onClick={() => {
            const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = "tanweer-tickets.csv";
            a.click();
          }}
        >
          تصدير
        </Btn>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="المفتوحة" value={openN} />
        <Stat label="قيد المتابعة" value={state.tickets.filter((t) => t.status === "pending").length} />
        <Stat label="مغلقة" value={state.tickets.filter((t) => t.status === "closed").length} />
        <Stat label="أولوية عالية" value={highN} hint={highN ? "تحتاج ردًا سريعًا" : "لا عاجل"} />
      </div>

      <Card className="space-y-3">
        <h2 className="font-bold text-navy">فتح تذكرة</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="الموضوع">
            <input className={inputCls} value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} />
          </Field>
          <Field label="البريد">
            <input className={inputCls} value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} />
          </Field>
          <Field label="الأولوية">
            <select
              className={inputCls}
              value={draft.priority}
              onChange={(e) => setDraft({ ...draft, priority: e.target.value as typeof draft.priority })}
            >
              <option value="low">منخفضة</option>
              <option value="normal">عادية</option>
              <option value="high">عالية</option>
            </select>
          </Field>
          <Field label="القسم">
            <select className={inputCls} value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
              {cats.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="الرسالة">
          <textarea className={inputCls + " min-h-24"} value={draft.message} onChange={(e) => setDraft({ ...draft, message: e.target.value })} />
        </Field>
        <Btn onClick={create}>فتح تذكرة</Btn>
      </Card>

      <Card className="flex flex-wrap items-center gap-2">
        <input className={inputCls + " max-w-xs"} placeholder="بحث..." value={q} onChange={(e) => setQ(e.target.value)} />
        {(["all", "open", "pending", "closed"] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatus(s)}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${status === s ? "bg-navy text-white" : "bg-cream text-navy"}`}
          >
            {s === "all" ? "الكل" : statusLabel[s]}
          </button>
        ))}
        {(["all", "high", "normal", "low"] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPri(p)}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${pri === p ? "bg-gold text-navy" : "bg-cream text-navy"}`}
          >
            {p === "all" ? "كل الأولويات" : priorityLabel[p]}
          </button>
        ))}
      </Card>

      {list.length === 0 ? <Empty text="لا تذاكر مطابقة" /> : null}
      <div className="grid gap-4">
        {list.map((t) => {
          const who = state.users.find((u) => u.id === t.assignee);
          return (
            <Card key={t.id} className={t.priority === "high" && t.status !== "closed" ? "ring-1 ring-red-200" : ""}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <button type="button" className="min-w-0 text-start" onClick={() => setOpenId(openId === t.id ? null : t.id)}>
                  <p className="font-bold text-navy">{t.subject}</p>
                  <p className="mt-1 text-xs text-muted">
                    {t.from} · {t.category ?? "عام"} · منذ {ageHours(t.at)} ساعة · {t.replies?.length ?? 0} رد
                  </p>
                </button>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={priTone(t.priority)}>{priorityLabel[t.priority ?? "normal"]}</Badge>
                  <Badge tone={t.status === "closed" ? "muted" : t.status === "open" ? "gold" : "navy"}>
                    {statusLabel[t.status]}
                  </Badge>
                  <span className="text-xs text-muted">{who?.name ?? "غير معيّنة"}</span>
                </div>
              </div>
              {openId === t.id ? (
                <div className="mt-4 space-y-3 border-t border-navy/8 pt-4">
                  <p className="text-sm leading-7 text-ink">{t.message}</p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Field label="الحالة">
                      <select
                        className={inputCls}
                        value={t.status}
                        onChange={(e) => update(t.id, (x) => (x.status = e.target.value as Ticket["status"]))}
                      >
                        <option value="open">مفتوحة</option>
                        <option value="pending">قيد المتابعة</option>
                        <option value="closed">مغلقة</option>
                      </select>
                    </Field>
                    <Field label="الأولوية">
                      <select
                        className={inputCls}
                        value={t.priority ?? "normal"}
                        onChange={(e) => update(t.id, (x) => (x.priority = e.target.value as Ticket["priority"]))}
                      >
                        <option value="low">منخفضة</option>
                        <option value="normal">عادية</option>
                        <option value="high">عالية</option>
                      </select>
                    </Field>
                    <Field label="التعيين">
                      <select
                        className={inputCls}
                        value={t.assignee ?? ""}
                        onChange={(e) => update(t.id, (x) => (x.assignee = e.target.value))}
                      >
                        <option value="">غير معيّنة</option>
                        {state.users
                          .filter((u) => u.active)
                          .map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.name}
                            </option>
                          ))}
                      </select>
                    </Field>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-navy">الردود</p>
                    {(t.replies ?? []).map((r) => (
                      <div key={r.id} className="rounded-xl bg-cream px-3 py-2 text-sm">
                        <p className="text-xs text-gold-dark">
                          {r.from} · {new Date(r.at).toLocaleString("ar-SA")}
                        </p>
                        <p className="mt-1">{r.body}</p>
                      </div>
                    ))}
                    <textarea
                      className={inputCls + " min-h-20"}
                      placeholder="اكتب ردًا..."
                      value={current?.id === t.id ? reply : ""}
                      onChange={(e) => setReply(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Btn
                        onClick={() => {
                          if (!reply.trim()) return;
                          update(t.id, (x) => {
                            x.replies = [
                              ...(x.replies ?? []),
                              {
                                id: uid("tr"),
                                from: session?.name ?? "فريق تنوير",
                                body: reply.trim(),
                                at: new Date().toISOString(),
                              },
                            ];
                            if (x.status === "open") x.status = "pending";
                          });
                          setReply("");
                          pushToast({ title: "أُضيف الرد", type: "success" });
                        }}
                      >
                        إرسال الرد
                      </Btn>
                      <Btn
                        variant="danger"
                        onClick={() => {
                          patch((s) => {
                            s.tickets = s.tickets.filter((i) => i.id !== t.id);
                            return s;
                          });
                          setOpenId(null);
                        }}
                      >
                        حذف
                      </Btn>
                    </div>
                  </div>
                </div>
              ) : null}
            </Card>
          );
        })}
      </div>
    </Shell>
  );
}
