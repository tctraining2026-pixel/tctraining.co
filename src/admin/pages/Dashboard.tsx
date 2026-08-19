import { Link } from "react-router-dom";
import { useAdmin } from "../context";
import { navGroups, snapshot, moduleMeta } from "../nav";
import { ROLE_LABEL } from "../types";
import { Badge, Card, Shell, Stat } from "../ui";

function nowLabel() {
  return new Date().toLocaleDateString("ar-SA", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function DashboardPage() {
  const { state, session, can } = useAdmin();
  const s = snapshot(state);
  const meta = moduleMeta(s);
  const today = state.visits[state.visits.length - 1];
  const max = Math.max(...state.visits.map((v) => v.count), 1);
  const health = [
    !s.maintenance,
    s.proxy,
    s.errors === 0,
    s.seoReady === s.seoTotal,
    Boolean(s.trackingId),
  ].filter(Boolean).length;
  const healthPct = Math.round((health / 5) * 100);

  return (
    <Shell
      title={`مرحبًا، ${session?.name.split(" ")[0] ?? ""}`}
      subtitle={`${nowLabel()} · ${ROLE_LABEL[session?.role ?? "viewer"]} · عرض سريع لكل وحدات اللوحة`}
      actions={
        <div className="flex flex-wrap gap-2">
          <Link to="/" className="rounded-xl border border-navy/15 bg-white px-4 py-2 text-sm font-semibold text-navy">
            عرض الموقع
          </Link>
          <Link to="/admin/blog" className="rounded-xl bg-gold px-4 py-2 text-sm font-semibold text-navy-deep">
            مقال جديد
          </Link>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="زيارات اليوم" value={s.todayVisits} hint={`${s.uniqueToday} زائر فريد`} />
        <Stat label="آخر 14 يومًا" value={s.weekVisits} />
        <Stat label="محتوى منشور" value={s.pagesLive + s.postsLive} hint={`${s.postsLive} مقال · ${s.pagesLive} صفحة`} />
        <Stat label="تذاكر مفتوحة" value={s.ticketsOpen} hint={`${s.unread} إشعار`} />
        <Card className="relative overflow-hidden">
          <p className="text-xs font-medium tracking-wide text-muted">صحة النظام</p>
          <p className="mt-2 text-2xl font-bold text-navy">{healthPct}%</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-navy/10">
            <div className="h-full rounded-full bg-gradient-to-l from-gold to-navy" style={{ width: `${healthPct}%` }} />
          </div>
          <p className="mt-1 text-xs text-gold-dark">{s.maintenance ? "وضع الصيانة" : "التشغيل طبيعي"}</p>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold text-navy">حركة الزيارات</h2>
            <Link to="/admin/analytics" className="text-xs font-semibold text-gold-dark">
              التفاصيل
            </Link>
          </div>
          <div className="flex h-40 items-end gap-1.5">
            {state.visits.map((v) => (
              <div key={v.day} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className={`w-full rounded-t-md ${v.day === today?.day ? "bg-gold" : "bg-gradient-to-t from-navy to-navy-soft"}`}
                  style={{ height: `${Math.max((v.count / max) * 100, 6)}%` }}
                  title={`${v.day}: ${v.count}`}
                />
                <span className="text-[9px] text-muted">{v.day.slice(8)}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold text-navy">النشاط الأخير</h2>
            <Link to="/admin/notifications" className="text-xs font-semibold text-gold-dark">
              الكل
            </Link>
          </div>
          <ul className="space-y-3">
            {state.notices.slice(0, 5).map((n) => (
              <li key={n.id} className="flex gap-3">
                {n.image ? (
                  <img src={n.image} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
                ) : (
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-cream text-gold">●</span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-navy">{n.title}</p>
                  <p className="truncate text-xs text-muted">{n.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {navGroups.map((g) => {
        const items = g.items.filter((i) => i.to !== "/admin" && (!i.perm || can(i.perm)));
        if (!items.length) return null;
        return (
          <section key={g.title}>
            <h2 className="mb-3 text-sm font-bold text-navy">{g.title}</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((i) => {
                const Icon = i.icon;
                const m = meta[i.to];
                const tone =
                  m?.tone === "warn"
                    ? "border-amber-200 bg-amber-50/60"
                    : m?.tone === "off"
                      ? "border-navy/8 bg-white"
                      : "border-navy/8 bg-white hover:border-gold/50";
                return (
                  <Link
                    key={i.to}
                    to={i.to}
                    className={`flex items-start gap-3 rounded-2xl border p-4 transition hover:-translate-y-0.5 hover:shadow-md ${tone}`}
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy text-gold">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-navy">{i.label}</span>
                      <span className="mt-0.5 block text-xs text-muted">{i.hint}</span>
                      <span className="mt-1 block text-xs font-semibold text-gold-dark">{m?.value}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <h2 className="mb-3 font-bold text-navy">حالة سريعة</h2>
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between">
              <span>الصيانة</span>
              <Badge tone={s.maintenance ? "red" : "green"}>{s.maintenance ? "مفعّل" : "متوقف"}</Badge>
            </li>
            <li className="flex justify-between">
              <span>Cloudflare</span>
              <Badge tone={s.proxy ? "green" : "muted"}>{s.proxy ? "جاهز" : "غير مفعّل"}</Badge>
            </li>
            <li className="flex justify-between">
              <span>التحقق البشري</span>
              <Badge tone={s.captcha ? "green" : "muted"}>{s.captcha ? "مفعّل" : "متوقف"}</Badge>
            </li>
            <li className="flex justify-between">
              <span>السيو</span>
              <Badge tone={s.seoReady === s.seoTotal ? "green" : "gold"}>
                {s.seoReady}/{s.seoTotal}
              </Badge>
            </li>
          </ul>
        </Card>
        <Card>
          <h2 className="mb-3 font-bold text-navy">آخر التذاكر</h2>
          <ul className="space-y-2 text-sm">
            {state.tickets.slice(0, 3).map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-2">
                <span className="truncate">{t.subject}</span>
                <Badge tone={t.status === "closed" ? "muted" : t.status === "open" ? "gold" : "navy"}>
                  {t.status === "open" ? "مفتوحة" : t.status === "pending" ? "متابعة" : "مغلقة"}
                </Badge>
              </li>
            ))}
          </ul>
          <Link to="/admin/tickets" className="mt-3 inline-block text-xs font-semibold text-gold-dark">
            إدارة التذاكر
          </Link>
        </Card>
        <Card>
          <h2 className="mb-3 font-bold text-navy">اختصارات</h2>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {[
              ["/admin/pages", "صفحة جديدة"],
              ["/admin/media", "رفع صورة"],
              ["/admin/seo", "تهيئة السيو"],
              ["/admin/sitemap", "خريطة الموقع"],
              ["/admin/users", "مستخدم"],
              ["/admin/security", "الحماية"],
            ].map(([to, l]) => (
              <Link key={to} to={to} className="rounded-xl bg-cream px-3 py-2 text-center font-medium text-navy hover:bg-gold/20">
                {l}
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </Shell>
  );
}
