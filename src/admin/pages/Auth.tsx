import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { MathCaptcha } from "../Captcha";
import { useAdmin } from "../context";
import { AUTH_MSG } from "../security";
import { Btn, Field, inputCls } from "../ui";

function AuthShell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  useEffect(() => {
    const html = document.documentElement;
    const prevDir = html.dir;
    const prevLang = html.lang;
    html.dir = "rtl";
    html.lang = "ar";
    html.classList.add("admin-mode");
    return () => {
      html.dir = prevDir;
      html.lang = prevLang;
      html.classList.remove("admin-mode");
    };
  }, []);

  return (
    <div className="admin-shell geo-bg relative min-h-svh w-full overflow-hidden" dir="rtl">
      <div className="absolute inset-0 bg-navy-deep/40" />
      <div className="relative mx-auto flex min-h-svh max-w-md flex-col justify-center px-4 py-10">
        <div className="mb-6 text-center">
          <img src="/brand/logo.png" alt="تنوير" className="mx-auto h-16 w-16 rounded-2xl bg-white object-contain p-1" />
          <h1 className="mt-4 text-2xl font-bold text-white">{title}</h1>
          <p className="mt-1 text-sm text-gold">لوحة تحكم تنوير — هوية سعودية</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-2xl">{children}</div>
      </div>
    </div>
  );
}

export function AdminLogin() {
  const { session, login, state } = useAdmin();
  const sec = state.settings.security;
  const nav = useNavigate();
  const loc = useLocation();
  const from = (loc.state as { from?: string } | null)?.from ?? "/admin";
  const [email, setEmail] = useState(sec.hideDemoHint ? "" : "admin@tanweer.sa");
  const [password, setPassword] = useState(sec.hideDemoHint ? "" : "Tanweer@2030");
  const [err, setErr] = useState("");
  const [captchaOk, setCaptchaOk] = useState(!sec.captchaOnLogin);
  const [captchaKey, setCaptchaKey] = useState(0);
  const onCaptcha = useCallback((ok: boolean) => setCaptchaOk(ok), []);

  if (session) return <Navigate to={from} replace />;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (sec.captchaOnLogin && !captchaOk) {
      setErr("أكمل التحقق البشري أولاً.");
      return;
    }
    const result = login(email, password);
    if (result !== "ok") {
      setErr(AUTH_MSG[result]);
      setCaptchaKey((n) => n + 1);
      return;
    }
    nav(from, { replace: true });
  };

  return (
    <AuthShell title="تسجيل الدخول">
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="البريد الإلكتروني">
          <input className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
        </Field>
        <Field label="كلمة المرور">
          <input className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
        </Field>
        {sec.captchaOnLogin ? <MathCaptcha resetKey={captchaKey} onValid={onCaptcha} /> : null}
        {err ? <p className="text-sm text-red-600">{err}</p> : null}
        <Btn type="submit" variant="navy">
          دخول لوحة التحكم
        </Btn>
        <div className="flex justify-between text-xs text-muted">
          {sec.allowForgot ? (
            <Link to="/admin/forgot" className="hover:text-gold-dark">
              نسيت كلمة المرور؟
            </Link>
          ) : (
            <span />
          )}
          {sec.allowRegister ? (
            <Link to="/admin/register" className="hover:text-gold-dark">
              إنشاء حساب
            </Link>
          ) : null}
        </div>
        {sec.hideDemoHint ? null : (
          <p className="rounded-xl bg-cream px-3 py-2 text-xs text-muted">
            الحساب التجريبي: admin@tanweer.sa / Tanweer@2030
          </p>
        )}
      </form>
    </AuthShell>
  );
}

export function AdminRegister() {
  const { session, register, state } = useAdmin();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  if (!state.settings.security.allowRegister) return <Navigate to="/admin/login" replace />;
  if (session) return <Navigate to="/admin" replace />;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = register(name, email, password);
    if (result !== "ok") setErr(AUTH_MSG[result]);
    else nav("/admin");
  };

  return (
    <AuthShell title="إنشاء حساب">
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="الاسم">
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} required />
        </Field>
        <Field label="البريد">
          <input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Field>
        <Field label="كلمة المرور">
          <input className={inputCls} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </Field>
        {err ? <p className="text-sm text-red-600">{err}</p> : null}
        <Btn type="submit" variant="navy">
          تسجيل
        </Btn>
        <p className="text-center text-xs text-muted">
          لديك حساب؟{" "}
          <Link to="/admin/login" className="text-gold-dark">
            دخول
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

export function AdminForgot() {
  const { state } = useAdmin();
  const [sent, setSent] = useState(false);
  if (!state.settings.security.allowForgot) return <Navigate to="/admin/login" replace />;
  return (
    <AuthShell title="استعادة كلمة المرور">
      {sent ? (
        <p className="text-sm text-navy">تم إرسال رابط الاستعادة إلى بريدك (محاكاة محلية).</p>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
        >
          <Field label="البريد المرتبط بالحساب">
            <input className={inputCls} type="email" required />
          </Field>
          <Btn type="submit" variant="navy">
            إرسال الرابط
          </Btn>
        </form>
      )}
      <p className="mt-4 text-center text-xs">
        <Link to="/admin/login" className="text-gold-dark">
          العودة لتسجيل الدخول
        </Link>
      </p>
    </AuthShell>
  );
}
