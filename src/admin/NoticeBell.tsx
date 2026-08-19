import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { NOTICE_TYPE_LABEL, noticeHref, noticeTone } from "./cms/noticeModel";
import { useAdmin } from "./context";
import { IconBell } from "./icons";
import { Badge } from "./ui";

export function NoticeBell() {
  const { state, patch } = useAdmin();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const unread = state.notices.filter((n) => !n.read);
  const recent = [...state.notices].sort((a, b) => +new Date(b.at) - +new Date(a.at)).slice(0, 7);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const markRead = (id: string) =>
    patch((s) => {
      const x = s.notices.find((n) => n.id === id);
      if (x) x.read = true;
      return s;
    });

  const openNotice = (id: string) => {
    const n = state.notices.find((x) => x.id === id);
    if (!n) return;
    markRead(id);
    setOpen(false);
    nav(noticeHref(n));
  };

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative shrink-0 rounded-xl border border-navy/10 p-2"
        aria-expanded={open}
        aria-label="الإشعارات"
      >
        <IconBell className="h-5 w-5 text-navy" />
        {unread.length ? (
          <span className="absolute -top-1 -start-1 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-navy">
            {unread.length}
          </span>
        ) : null}
      </button>
      {open ? (
        <div className="absolute end-0 top-full z-50 mt-2 w-[min(92vw,380px)] overflow-hidden rounded-2xl border border-navy/10 bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-navy/8 px-4 py-3">
            <p className="text-sm font-bold text-navy">الإشعارات</p>
            {unread.length ? (
              <button
                type="button"
                className="text-xs font-semibold text-gold-dark"
                onClick={() =>
                  patch((s) => {
                    s.notices.forEach((n) => {
                      n.read = true;
                    });
                    return s;
                  })
                }
              >
                تعليم الكل مقروء
              </button>
            ) : (
              <span className="text-xs text-muted">لا جديد</span>
            )}
          </div>
          <ul className="max-h-[min(70vh,420px)] overflow-y-auto">
            {recent.length === 0 ? (
              <li className="px-4 py-8 text-center text-sm text-muted">لا إشعارات بعد</li>
            ) : (
              recent.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => openNotice(n.id)}
                    className={`flex w-full gap-3 px-4 py-3 text-right hover:bg-cream/70 ${n.read ? "" : "bg-gold/5"}`}
                  >
                    {n.image ? (
                      <img src={n.image} alt="" className="h-11 w-11 shrink-0 rounded-lg object-cover" />
                    ) : (
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-cream text-gold">●</span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-navy">{n.title}</span>
                        <Badge tone={noticeTone(n.type)}>{NOTICE_TYPE_LABEL[n.type]}</Badge>
                        {!n.read ? <Badge>جديد</Badge> : null}
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-xs text-muted">{n.body}</span>
                      <span className="mt-1 block text-[10px] text-muted">
                        {new Date(n.at).toLocaleString("ar-SA")}
                        {n.link ? " · فتح المصدر" : " · عرض التفاصيل"}
                      </span>
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>
          <Link
            to="/admin/notifications"
            onClick={() => setOpen(false)}
            className="block border-t border-navy/8 px-4 py-3 text-center text-sm font-semibold text-navy hover:bg-cream"
          >
            كل الإشعارات
          </Link>
        </div>
      ) : null}
    </div>
  );
}
