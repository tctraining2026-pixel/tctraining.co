import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAdmin } from "../context";
import { ROLE_LABEL, type Permission, type RoleId } from "../types";
import { Badge, Btn, Card, Shell, Stat } from "../ui";

const ALL: Permission[] = [
  "dashboard",
  "content",
  "blog",
  "media",
  "seo",
  "ads",
  "users",
  "tickets",
  "settings",
  "monitor",
];

const labels: Record<Permission, string> = {
  dashboard: "لوحة المعلومات",
  content: "المحتوى",
  blog: "المدونة",
  media: "الوسائط",
  seo: "السيو",
  ads: "الإعلانات",
  users: "المستخدمون",
  tickets: "التذاكر",
  settings: "الإعدادات",
  monitor: "المراقبة",
};

const hints: Record<Permission, string> = {
  dashboard: "الملخص العام والمؤشرات",
  content: "الصفحات والقوائم والقوالب",
  blog: "المقالات والأقسام",
  media: "مكتبة الصور",
  seo: "السيو وRobots والخريطة والتحويلات",
  ads: "البنرات والمواضع",
  users: "الحسابات والأدوار",
  tickets: "التواصل والمتابعة",
  settings: "الموقع والحماية وCloudflare",
  monitor: "الإحصائيات والتتبع والإشعارات والأخطاء",
};

const defaults: Record<RoleId, Permission[]> = {
  super: [...ALL],
  admin: ["dashboard", "content", "blog", "media", "seo", "ads", "tickets", "monitor"],
  editor: ["dashboard", "content", "blog", "media"],
  support: ["dashboard", "tickets", "monitor"],
  viewer: ["dashboard"],
};

export function RolesPage() {
  const { state, session, patch, pushToast } = useAdmin();
  const [q, setQ] = useState("");
  const [view, setView] = useState<"matrix" | "cards">("matrix");
  const [focus, setFocus] = useState<RoleId | "all">("all");

  const perms = useMemo(
    () => ALL.filter((p) => !q.trim() || labels[p].includes(q.trim()) || hints[p].includes(q.trim())),
    [q],
  );

  const count = (id: RoleId) => state.users.filter((u) => u.role === id).length;

  const toggle = (roleId: RoleId, perm: Permission, on: boolean) => {
    if (roleId === "super" && !on && (perm === "users" || perm === "settings")) {
      pushToast({ title: "لا يُنزع من المدير الأعلى صلاحية المستخدمين أو الإعدادات", type: "warning" });
      return;
    }
    if (roleId === "super" && !on) {
      const role = state.roles.find((r) => r.id === "super");
      if (role && role.permissions.length <= 1) {
        pushToast({ title: "المدير الأعلى يجب أن يحتفظ بصلاحية واحدة على الأقل", type: "warning" });
        return;
      }
    }
    patch((s) => {
      const r = s.roles.find((x) => x.id === roleId);
      if (!r) return s;
      if (on) r.permissions = [...new Set([...r.permissions, perm])];
      else r.permissions = r.permissions.filter((x) => x !== perm);
      return s;
    });
  };

  const setAll = (roleId: RoleId, on: boolean) => {
    if (roleId === "super" && !on) {
      pushToast({ title: "لا يمكن تفريغ صلاحيات المدير الأعلى", type: "warning" });
      return;
    }
    patch((s) => {
      const r = s.roles.find((x) => x.id === roleId);
      if (!r) return s;
      r.permissions = on ? [...ALL] : roleId === "super" ? ["users", "settings", "dashboard"] : [];
      return s;
    });
  };

  const restore = () => {
    patch((s) => {
      s.roles = s.roles.map((r) => ({ ...r, permissions: [...defaults[r.id]] }));
      return s;
    });
    pushToast({ title: "أُعيدت الصلاحيات الافتراضية", type: "success" });
  };

  const roles = focus === "all" ? state.roles : state.roles.filter((r) => r.id === focus);

  return (
    <Shell
      title="نظام الصلاحيات"
      subtitle="مصفوفة أدوار دقيقة — مع حماية المدير الأعلى وعدد المستخدمين لكل دور"
      actions={
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/users" className="rounded-xl border border-navy/15 bg-white px-4 py-2 text-sm font-semibold text-navy">
            المستخدمون
          </Link>
          <Btn variant="ghost" onClick={() => setView(view === "matrix" ? "cards" : "matrix")}>
            {view === "matrix" ? "عرض بطاقات" : "عرض مصفوفة"}
          </Btn>
          <Btn variant="ghost" onClick={restore}>
            استعادة الافتراضي
          </Btn>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {state.roles.map((r) => (
          <button key={r.id} type="button" onClick={() => setFocus(focus === r.id ? "all" : r.id)} className="text-start">
            <Stat
              label={r.name}
              value={`${r.permissions.length}/${ALL.length}`}
              hint={`${count(r.id)} مستخدم${session?.role === r.id ? " · دورك" : ""}`}
            />
          </button>
        ))}
      </div>

      <Card className="flex flex-wrap items-center gap-2">
        <input
          className="w-full max-w-xs rounded-xl border border-navy/15 bg-paper px-3 py-2.5 text-sm outline-none focus:border-gold"
          placeholder="بحث في الصلاحيات..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button
          type="button"
          onClick={() => setFocus("all")}
          className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${focus === "all" ? "bg-navy text-white" : "bg-cream text-navy"}`}
        >
          كل الأدوار
        </button>
      </Card>

      {view === "matrix" ? (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="text-muted">
                  <th className="pb-3 text-start">الصلاحية</th>
                  {roles.map((r) => (
                    <th key={r.id} className="pb-3 text-center">
                      <p className="font-bold text-navy">{r.name}</p>
                      <p className="text-[11px] font-normal">{count(r.id)} مستخدم</p>
                      <div className="mt-1 flex justify-center gap-1">
                        <button type="button" className="text-[10px] text-gold-dark" onClick={() => setAll(r.id, true)}>
                          الكل
                        </button>
                        <button type="button" className="text-[10px] text-muted" onClick={() => setAll(r.id, false)}>
                          لا شيء
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {perms.map((p) => (
                  <tr key={p} className="border-t border-navy/8">
                    <td className="py-2.5">
                      <p className="font-medium text-navy">{labels[p]}</p>
                      <p className="text-[11px] text-muted">{hints[p]}</p>
                    </td>
                    {roles.map((r) => {
                      const on = r.permissions.includes(p);
                      return (
                        <td key={r.id} className="text-center">
                          <input type="checkbox" checked={on} onChange={(e) => toggle(r.id, p, e.target.checked)} />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {roles.map((role) => (
            <Card key={role.id}>
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-navy">{role.name}</h3>
                  <p className="text-xs text-muted">
                    {count(role.id)} مستخدم · {role.permissions.length} صلاحية
                    {session?.role === role.id ? " · هذا دورك" : ""}
                  </p>
                </div>
                <Badge tone={role.id === "super" ? "gold" : "navy"}>{ROLE_LABEL[role.id]}</Badge>
              </div>
              <div className="mb-3 flex gap-2">
                <Btn variant="ghost" onClick={() => setAll(role.id, true)}>
                  تحديد الكل
                </Btn>
                <Btn variant="ghost" onClick={() => setAll(role.id, false)}>
                  إلغاء الكل
                </Btn>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {perms.map((p) => (
                  <label key={p} className="flex items-start gap-2 rounded-xl bg-cream px-3 py-2 text-sm">
                    <input
                      type="checkbox"
                      className="mt-0.5"
                      checked={role.permissions.includes(p)}
                      onChange={(e) => toggle(role.id, p, e.target.checked)}
                    />
                    <span>
                      <span className="block font-medium text-navy">{labels[p]}</span>
                      <span className="block text-[11px] text-muted">{hints[p]}</span>
                    </span>
                  </label>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Card>
        <p className="text-sm text-muted">
          القائمة الجانبية تختفي حسب صلاحية الحساب. بعد تعديل دورك قد تحتاج تحديث الصفحة لرؤية القوائم الجديدة.
        </p>
      </Card>
    </Shell>
  );
}
