import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAdmin } from "../context";
import { passwordIssue } from "../security";
import { uid } from "../store";
import { ROLE_LABEL, type RoleId, type User } from "../types";
import { Badge, Btn, Card, Dropzone, Empty, Field, Shell, Stat, inputCls } from "../ui";

function emptyUser(): User {
  return {
    id: uid("u"),
    name: "",
    email: "",
    password: "",
    role: "editor",
    avatar: "",
    active: true,
    lastSeen: new Date().toISOString(),
  };
}

function seenLabel(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("ar-SA");
}

export function UsersPage() {
  const { state, session, patch, pushToast } = useAdmin();
  const [edit, setEdit] = useState<User | null>(null);
  const [q, setQ] = useState("");
  const [role, setRole] = useState<"all" | RoleId>("all");
  const [status, setStatus] = useState<"all" | "active" | "off">("all");
  const [showPass, setShowPass] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");

  const supers = state.users.filter((u) => u.role === "super" && u.active);
  const list = useMemo(() => {
    return state.users.filter((u) => {
      if (role !== "all" && u.role !== role) return false;
      if (status === "active" && !u.active) return false;
      if (status === "off" && u.active) return false;
      if (q.trim() && !`${u.name} ${u.email} ${ROLE_LABEL[u.role]}`.includes(q.trim())) return false;
      return true;
    });
  }, [state.users, q, role, status]);

  const save = () => {
    if (!edit) return;
    if (!edit.name.trim() || !edit.email.trim()) {
      pushToast({ title: "الاسم والبريد مطلوبان", type: "warning" });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(edit.email)) {
      pushToast({ title: "البريد غير صالح", type: "warning" });
      return;
    }
    if (state.users.some((u) => u.email.toLowerCase() === edit.email.toLowerCase() && u.id !== edit.id)) {
      pushToast({ title: "البريد مستخدم مسبقًا", type: "warning" });
      return;
    }
    const passErr = passwordIssue(edit.password, state.settings.security);
    if (passErr) {
      pushToast({ title: passErr, type: "warning" });
      return;
    }
    if (session && edit.id === session.id && !edit.active) {
      pushToast({ title: "لا يمكن إيقاف حسابك الحالي", type: "warning" });
      return;
    }
    if (session && edit.id === session.id && edit.role !== "super" && supers.length <= 1 && session.role === "super") {
      pushToast({ title: "لا يمكن إزالة آخر مدير أعلى", type: "warning" });
      return;
    }
    patch((s) => {
      const i = s.users.findIndex((u) => u.id === edit.id);
      if (i >= 0) s.users[i] = edit;
      else s.users.unshift(edit);
      return s;
    });
    pushToast({ title: "حُفظ المستخدم", type: "success" });
    setEdit(null);
    setShowPass(false);
  };

  const csv = [
    "الاسم,البريد,الدور,الحالة,آخر ظهور",
    ...state.users.map((u) => [u.name, u.email, ROLE_LABEL[u.role], u.active ? "نشط" : "موقوف", u.lastSeen].join(",")),
  ].join("\n");

  return (
    <Shell
      title="المستخدمون"
      subtitle="حسابات، أدوار، صور، وحماية من إيقاف حسابك أو آخر مدير أعلى"
      actions={
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/roles" className="rounded-xl border border-navy/15 bg-white px-4 py-2 text-sm font-semibold text-navy">
            الصلاحيات
          </Link>
          <Btn
            variant="ghost"
            onClick={() => {
              const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
              const a = document.createElement("a");
              a.href = URL.createObjectURL(blob);
              a.download = "tanweer-users.csv";
              a.click();
            }}
          >
            تصدير
          </Btn>
          <Btn onClick={() => setEdit(emptyUser())}>مستخدم جديد</Btn>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="الحسابات" value={state.users.length} />
        <Stat label="النشطون" value={state.users.filter((u) => u.active).length} />
        <Stat label="الموقوفون" value={state.users.filter((u) => !u.active).length} />
        <Stat label="مدراء أعلى" value={supers.length} />
      </div>

      <Card className="flex flex-wrap items-center gap-2">
        <input className={inputCls + " max-w-xs"} placeholder="بحث بالاسم أو البريد..." value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={inputCls + " max-w-[160px]"} value={role} onChange={(e) => setRole(e.target.value as typeof role)}>
          <option value="all">كل الأدوار</option>
          {state.roles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        {(["all", "active", "off"] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatus(s)}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${status === s ? "bg-navy text-white" : "bg-cream text-navy"}`}
          >
            {s === "all" ? "الكل" : s === "active" ? "نشط" : "موقوف"}
          </button>
        ))}
        <Btn variant="ghost" onClick={() => setView(view === "grid" ? "list" : "grid")}>
          {view === "grid" ? "قائمة" : "بطاقات"}
        </Btn>
      </Card>

      {edit ? (
        <Card className="space-y-4">
          <h2 className="font-bold text-navy">{state.users.some((u) => u.id === edit.id) ? "تحرير مستخدم" : "مستخدم جديد"}</h2>
          <div className="grid gap-4 lg:grid-cols-[1fr_220px]">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="الاسم">
                <input className={inputCls} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
              </Field>
              <Field label="البريد">
                <input className={inputCls} value={edit.email} onChange={(e) => setEdit({ ...edit, email: e.target.value })} />
              </Field>
              <Field label="الدور">
                <select className={inputCls} value={edit.role} onChange={(e) => setEdit({ ...edit, role: e.target.value as RoleId })}>
                  {state.roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="كلمة المرور">
                <div className="flex gap-2">
                  <input
                    className={inputCls}
                    type={showPass ? "text" : "password"}
                    value={edit.password}
                    onChange={(e) => setEdit({ ...edit, password: e.target.value })}
                  />
                  <Btn variant="ghost" onClick={() => setShowPass((v) => !v)}>
                    {showPass ? "إخفاء" : "إظهار"}
                  </Btn>
                </div>
              </Field>
              <label className="flex items-center gap-2 text-sm sm:col-span-2">
                <input type="checkbox" checked={edit.active} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} />
                الحساب نشط
              </label>
            </div>
            <div>
              <Dropzone
                label="صورة المستخدم"
                onFiles={(files) => {
                  const f = files[0];
                  if (!f) return;
                  const r = new FileReader();
                  r.onload = () => setEdit({ ...edit, avatar: String(r.result) });
                  r.readAsDataURL(f);
                }}
              />
              {edit.avatar ? <img src={edit.avatar} alt="" className="mt-3 h-20 w-20 rounded-2xl object-cover" /> : null}
            </div>
          </div>
          <p className="text-xs text-muted">
            صلاحيات الدور: {(state.roles.find((r) => r.id === edit.role)?.permissions ?? []).join(" · ") || "—"}
          </p>
          <div className="flex gap-2">
            <Btn onClick={save}>حفظ</Btn>
            <Btn variant="ghost" onClick={() => setEdit(null)}>
              إلغاء
            </Btn>
          </div>
        </Card>
      ) : null}

      {list.length === 0 ? <Empty text="لا مستخدمين مطابقين" /> : null}

      {view === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((u) => (
            <Card key={u.id} className="flex items-center gap-4">
              <span className="grid h-14 w-14 place-items-center overflow-hidden rounded-2xl bg-navy text-lg font-bold text-gold">
                {u.avatar ? <img src={u.avatar} alt="" className="h-full w-full object-cover" /> : u.name.slice(0, 1)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-navy">
                  {u.name} {session?.id === u.id ? <span className="text-xs text-gold-dark">(أنت)</span> : null}
                </p>
                <p className="truncate text-xs text-muted">{u.email}</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  <Badge tone="gold">{ROLE_LABEL[u.role]}</Badge>
                  <Badge tone={u.active ? "green" : "muted"}>{u.active ? "نشط" : "موقوف"}</Badge>
                </div>
                <p className="mt-1 text-[11px] text-muted">آخر ظهور: {seenLabel(u.lastSeen)}</p>
              </div>
              <div className="flex flex-col gap-1">
                <Btn variant="ghost" onClick={() => setEdit({ ...u })}>
                  تحرير
                </Btn>
                <Btn
                  variant="ghost"
                  onClick={() => {
                    if (session?.id === u.id) {
                      pushToast({ title: "لا يمكن إيقاف حسابك", type: "warning" });
                      return;
                    }
                    patch((s) => {
                      const x = s.users.find((i) => i.id === u.id);
                      if (x) x.active = !x.active;
                      return s;
                    });
                  }}
                >
                  {u.active ? "إيقاف" : "تفعيل"}
                </Btn>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="text-muted">
                <tr>
                  <th className="pb-2 text-start">المستخدم</th>
                  <th className="pb-2 text-start">الدور</th>
                  <th className="pb-2 text-start">الحالة</th>
                  <th className="pb-2 text-start">آخر ظهور</th>
                  <th className="pb-2 text-start">إجراء</th>
                </tr>
              </thead>
              <tbody>
                {list.map((u) => (
                  <tr key={u.id} className="border-t border-navy/8">
                    <td className="py-2">
                      <p className="font-medium text-navy">{u.name}</p>
                      <p className="text-xs text-muted">{u.email}</p>
                    </td>
                    <td>{ROLE_LABEL[u.role]}</td>
                    <td>
                      <Badge tone={u.active ? "green" : "muted"}>{u.active ? "نشط" : "موقوف"}</Badge>
                    </td>
                    <td className="text-xs">{seenLabel(u.lastSeen)}</td>
                    <td>
                      <Btn variant="ghost" onClick={() => setEdit({ ...u })}>
                        تحرير
                      </Btn>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </Shell>
  );
}
