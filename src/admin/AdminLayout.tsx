import { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, Navigate, useLocation, useNavigate, Link } from "react-router-dom";
import { NoticeBell } from "./NoticeBell";
import { useAdmin } from "./context";
import { ToastHost } from "./ui";
import { IconClose, IconLogout, IconMenu, IconSearch } from "./icons";
import { allNavItems, navGroups, sidebarBadge, snapshot } from "./nav";
import { ROLE_LABEL } from "./types";

export function AdminLayout() {
  const { session, can, logout, toasts, dismissToast, state } = useAdmin();
  const loc = useLocation();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  useEffect(() => {
    const html = document.documentElement;
    const prevDir = html.dir;
    const prevLang = html.lang;
    html.dir = "rtl";
    html.lang = "ar";
    html.classList.add("admin-mode");
    document.body.classList.add("admin-mode");
    return () => {
      html.dir = prevDir;
      html.lang = prevLang;
      html.classList.remove("admin-mode");
      document.body.classList.remove("admin-mode");
    };
  }, []);

  useEffect(() => {
    setQ("");
    setOpen(false);
  }, [loc.pathname]);

  const snap = snapshot(state);
  const hits = useMemo(() => {
    const t = q.trim();
    if (!t) return [];
    return allNavItems().filter(
      (i) => (!i.perm || can(i.perm)) && (i.label.includes(t) || i.hint.includes(t) || i.to.includes(t)),
    );
  }, [q, can]);

  if (!session) {
    return <Navigate to="/admin/login" replace state={{ from: loc.pathname }} />;
  }

  const current =
    allNavItems().find((i) => loc.pathname === i.to) ??
    allNavItems()
      .filter((i) => i.to !== "/admin" && loc.pathname.startsWith(`${i.to}/`))
      .sort((a, b) => b.to.length - a.to.length)[0];

  const side = (
    <aside className="flex h-full w-full flex-col bg-navy text-cream">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <img src="/brand/logo.png" alt="" className="h-10 w-10 rounded-lg bg-white object-contain p-1" />
        <div>
          <p className="font-bold leading-none">تنوير</p>
          <p className="mt-1 text-[11px] text-gold">لوحة التحكم</p>
        </div>
        <button type="button" className="ms-auto lg:hidden" onClick={() => setOpen(false)}>
          <IconClose className="h-5 w-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {navGroups.map((g) => {
          const items = g.items.filter((i) => !i.perm || can(i.perm));
          if (!items.length) return null;
          return (
            <div key={g.title}>
              <p className="mb-2 px-2 text-[10px] font-bold tracking-[0.18em] text-gold/80">{g.title}</p>
              <div className="space-y-0.5">
                {items.map((i) => {
                  const Icon = i.icon;
                  const n = sidebarBadge(i.to, snap);
                  return (
                    <NavLink
                      key={i.to}
                      to={i.to}
                      end={i.to === "/admin"}
                      onClick={() => setOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition ${
                          isActive ? "bg-gold text-navy-deep" : "text-cream/80 hover:bg-white/10 hover:text-white"
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="flex-1">{i.label}</span>
                      {n ? (
                        <span className="grid min-w-5 place-items-center rounded-full bg-white/15 px-1.5 text-[10px] font-bold">
                          {n}
                        </span>
                      ) : null}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>
      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2">
          <span className="grid h-8 w-8 place-items-center overflow-hidden rounded-lg bg-gold text-xs font-bold text-navy">
            {session.avatar ? <img src={session.avatar} alt="" className="h-full w-full object-cover" /> : session.name.slice(0, 1)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{session.name}</p>
            <p className="text-[10px] text-gold">{ROLE_LABEL[session.role]}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            nav("/admin/login");
          }}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-cream/80 hover:bg-white/10"
        >
          <IconLogout className="h-4 w-4" />
          تسجيل الخروج
        </button>
      </div>
    </aside>
  );

  return (
    <div className="admin-shell flex min-h-svh w-full max-w-none bg-[#f3eee4] text-ink" dir="rtl">
      <div className="sticky top-0 hidden h-svh w-72 shrink-0 lg:flex">{side}</div>
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-navy/50" type="button" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 start-0 w-72">{side}</div>
        </div>
      ) : null}
      <div className="flex min-h-svh min-w-0 w-full flex-1 flex-col">
        <header className="sticky top-0 z-30 w-full border-b border-navy/8 bg-white/95 backdrop-blur">
          <div className="flex w-full items-center gap-3 px-4 py-3 sm:px-6">
            <button type="button" className="rounded-xl border border-navy/10 p-2 lg:hidden" onClick={() => setOpen(true)}>
              <IconMenu className="h-5 w-5 text-navy" />
            </button>
            <div className="hidden min-w-0 sm:block">
              <p className="text-[11px] text-muted">لوحة تنوير</p>
              <p className="truncate text-sm font-bold text-navy">{current?.label ?? "لوحة المعلومات"}</p>
            </div>
            <div className="relative min-w-0 flex-1">
              <IconSearch className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="بحث سريع في كل الأقسام..."
                className="w-full rounded-xl border border-navy/10 bg-paper py-2 ps-9 pe-3 text-sm outline-none focus:border-gold"
              />
              {q.trim() ? (
                <div className="absolute top-full z-40 mt-1 w-full overflow-hidden rounded-xl border border-navy/10 bg-white shadow-xl">
                  {hits.length === 0 ? (
                    <p className="px-4 py-3 text-sm text-muted">لا نتائج لـ «{q}»</p>
                  ) : (
                    hits.map((i) => {
                      const Icon = i.icon;
                      return (
                        <Link
                          key={i.to}
                          to={i.to}
                          onClick={() => setQ("")}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-cream"
                        >
                          <Icon className="h-4 w-4 text-gold-dark" />
                          <span className="font-medium text-navy">{i.label}</span>
                          <span className="text-xs text-muted">{i.hint}</span>
                        </Link>
                      );
                    })
                  )}
                </div>
              ) : null}
            </div>
            <Link
              to="/"
              target="_blank"
              className="hidden shrink-0 rounded-xl border border-navy/10 px-3 py-2 text-xs font-semibold text-navy md:block"
            >
              عرض الموقع
            </Link>
            <NoticeBell />
            <NavLink to="/admin/profile" className="flex shrink-0 items-center gap-2 rounded-xl border border-navy/10 px-2 py-1">
              <span className="grid h-8 w-8 place-items-center overflow-hidden rounded-lg bg-navy text-xs font-bold text-gold">
                {session.avatar ? (
                  <img src={session.avatar} alt="" className="h-full w-full object-cover" />
                ) : (
                  session.name.slice(0, 1)
                )}
              </span>
              <span className="hidden text-sm font-medium text-navy lg:block">{session.name}</span>
            </NavLink>
          </div>
        </header>
        <main className="w-full flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
      <ToastHost items={toasts} onClose={dismissToast} />
    </div>
  );
}
