import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import {
  activityAgeMs,
  applyBrowserHeaders,
  bumpHourCount,
  clearLoginFail,
  emailAllowed,
  enforceHttps,
  isLoginLocked,
  overHourLimit,
  passwordIssue,
  pushSecurityEvent,
  recordLoginFail,
  touchActivity,
  type AuthResult,
} from "./security";
import { buildError, ingestError, reasonText, shouldIgnore, type ErrorDraft } from "./errors";
import { loadState, saveState, uid } from "./store";
import type { AdminState, Notice, Permission, User } from "./types";

type Toast = { id: string; title: string; body?: string; type: Notice["type"] };

type Ctx = {
  state: AdminState;
  session: User | null;
  can: (p: Permission) => boolean;
  toasts: Toast[];
  dismissToast: (id: string) => void;
  pushToast: (t: Omit<Toast, "id">) => void;
  login: (email: string, password: string) => AuthResult;
  register: (name: string, email: string, password: string) => AuthResult;
  logout: () => void;
  patch: (fn: (s: AdminState) => AdminState) => void;
  logError: (input: string | ErrorDraft, source?: string) => void;
  notify: (n: Omit<Notice, "id" | "at" | "read">) => void;
};

const AdminCtx = createContext<Ctx | null>(null);

type Action =
  | { type: "patch"; fn: (s: AdminState) => AdminState }
  | { type: "toast"; toast: Toast }
  | { type: "dismiss"; id: string };

type Ui = { state: AdminState; toasts: Toast[] };

function reducer(ui: Ui, action: Action): Ui {
  if (action.type === "patch") return { ...ui, state: action.fn(structuredClone(ui.state)) };
  if (action.type === "toast") return { ...ui, toasts: [action.toast, ...ui.toasts].slice(0, 5) };
  return { ...ui, toasts: ui.toasts.filter((t) => t.id !== action.id) };
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const [{ state, toasts }, dispatch] = useReducer(reducer, undefined, () => ({
    state: loadState(),
    toasts: [],
  }));
  const visitRef = useRef(0);
  const toastPrefRef = useRef(true);
  const actorRef = useRef<string | null>(null);
  actorRef.current = state.users.find((u) => u.id === state.sessionId)?.email ?? null;

  useEffect(() => {
    saveState(state);
    toastPrefRef.current = state.settings.noticesPref.toasts;
  }, [state]);

  const apply = useCallback((fn: (s: AdminState) => AdminState) => {
    dispatch({ type: "patch", fn });
  }, []);

  const pushToast = useCallback((t: Omit<Toast, "id">) => {
    dispatch({ type: "toast", toast: { ...t, id: uid("toast") } });
  }, []);

  const notify = useCallback(
    (n: Omit<Notice, "id" | "at" | "read">) => {
      apply((s) => {
        s.notices.unshift({ ...n, id: uid("n"), at: new Date().toISOString(), read: false });
        s.notices = s.notices.slice(0, 40);
        return s;
      });
      if (toastPrefRef.current) {
        pushToast({ title: n.title, body: n.body, type: n.type });
      }
    },
    [apply, pushToast],
  );

  const logError = useCallback(
    (input: string | ErrorDraft, source?: string) => {
      const draft: ErrorDraft = typeof input === "string" ? { message: input, source } : { ...input, source: input.source || source };
      const pref = loadState().settings.errorsPref;
      if (shouldIgnore(draft.message, pref.ignoreContains ?? [])) return;
      const incoming = buildError(uid("e"), { ...draft, actor: draft.actor ?? actorRef.current ?? undefined });
      let isNew = true;
      apply((s) => {
        const result = ingestError(s, incoming);
        isNew = result.isNew;
        return s;
      });
      const toast = isNew ? pref.toastOnNew : pref.toastOnRepeat;
      if (toast && !draft.silent) {
        pushToast({
          title: isNew ? "خطأ جديد" : "تكرار خطأ",
          body: draft.message,
          type: incoming.level === "warning" || incoming.level === "info" ? "warning" : "error",
        });
      }
    },
    [apply, pushToast],
  );

  useEffect(() => {
    const pref = () => loadState().settings.errorsPref;
    const onErr = (e: ErrorEvent) => {
      const cfg = pref();
      const target = e.target;
      if (target && target !== window) {
        if (!cfg.captureResource) return;
        const el = target as HTMLElement & { src?: string; href?: string };
        logError({
          message: `تعذّر تحميل مورد ${el.tagName.toLowerCase()}`,
          source: el.tagName,
          kind: "network",
          level: "warning",
          url: el.src || el.href,
        });
        return;
      }
      if (!cfg.captureJs) return;
      logError({
        message: e.message || "خطأ جافاسكربت",
        source: e.filename || "window",
        kind: "js",
        level: "error",
        stack: e.error instanceof Error ? e.error.stack : undefined,
        line: e.lineno,
        col: e.colno,
      });
    };
    const onRej = (e: PromiseRejectionEvent) => {
      if (!pref().capturePromise) return;
      const parsed = reasonText(e.reason);
      logError({
        message: parsed.message || "وعد مرفوض",
        source: "unhandledrejection",
        kind: "promise",
        level: "error",
        stack: parsed.stack,
      });
    };
    window.addEventListener("error", onErr, true);
    window.addEventListener("unhandledrejection", onRej);
    return () => {
      window.removeEventListener("error", onErr, true);
      window.removeEventListener("unhandledrejection", onRej);
    };
  }, [logError]);

  useEffect(() => {
    applyBrowserHeaders(state.settings.security);
    enforceHttps(state.settings.security.forceHttps);
  }, [state.settings.security]);

  useEffect(() => {
    if (visitRef.current) return;
    visitRef.current = 1;
    const n = bumpHourCount("visit");
    const max = loadState().settings.security.maxVisitsPerHour;
    if (overHourLimit(n, max)) {
      pushToast({
        title: "حد الزيارات",
        body: "تم تجاوز الحد المسموح لهذه الجلسة.",
        type: "warning",
      });
    }
  }, [pushToast]);

  const session = useMemo(
    () => state.users.find((u) => u.id === state.sessionId) ?? null,
    [state.sessionId, state.users],
  );

  const can = useCallback(
    (p: Permission) => {
      if (!session) return false;
      const role = state.roles.find((r) => r.id === session.role);
      return role?.permissions.includes(p) ?? false;
    },
    [session, state.roles],
  );

  const login = (email: string, password: string): AuthResult => {
    const sec = state.settings.security;
    if (isLoginLocked(email)) return "locked";
    if (!emailAllowed(email, sec.allowedEmails)) return "email";
    const user = state.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password && u.active,
    );
    if (!user) {
      const locked = recordLoginFail(email, sec.maxLoginAttempts, sec.lockMinutes);
      if (sec.logFailedLogins) {
        apply((s) => {
          pushSecurityEvent(s, locked ? "lock" : "login-fail", email);
          return s;
        });
      }
      return locked ? "locked" : "bad";
    }
    clearLoginFail(email);
    touchActivity();
    apply((s) => {
      s.sessionId = user.id;
      const u = s.users.find((x) => x.id === user.id);
      if (u) u.lastSeen = new Date().toISOString();
      if (s.settings.security.logFailedLogins) pushSecurityEvent(s, "login-ok", user.email);
      return s;
    });
    pushToast({ title: "مرحبًا بك", body: user.name, type: "success" });
    return "ok";
  };

  const register = (name: string, email: string, password: string): AuthResult => {
    const sec = state.settings.security;
    if (!sec.allowRegister) {
      apply((s) => {
        pushSecurityEvent(s, "register-block", email);
        return s;
      });
      return "off";
    }
    if (!emailAllowed(email, sec.allowedEmails)) return "email";
    if (passwordIssue(password, sec)) return "weak";
    if (state.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) return "exists";
    apply((s) => {
      const user: User = {
        id: uid("u"),
        name,
        email,
        password,
        role: "viewer",
        avatar: "",
        active: true,
        lastSeen: new Date().toISOString(),
      };
      s.users.push(user);
      s.sessionId = user.id;
      return s;
    });
    touchActivity();
    return "ok";
  };

  const logout = () => apply((s) => ({ ...s, sessionId: null }));

  useEffect(() => {
    if (!session) return;
    const mins = state.settings.security.sessionMinutes;
    if (!mins) return;
    touchActivity();
    const onMove = () => touchActivity();
    window.addEventListener("pointerdown", onMove);
    window.addEventListener("keydown", onMove);
    const id = window.setInterval(() => {
      if (activityAgeMs() > mins * 60000) {
        apply((s) => ({ ...s, sessionId: null }));
        pushToast({ title: "انتهت الجلسة", body: "أعد تسجيل الدخول للمتابعة.", type: "warning" });
      }
    }, 15000);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("pointerdown", onMove);
      window.removeEventListener("keydown", onMove);
    };
  }, [session, state.settings.security.sessionMinutes, apply, pushToast]);

  const value: Ctx = {
    state,
    session,
    can,
    toasts,
    dismissToast: (id) => dispatch({ type: "dismiss", id }),
    pushToast,
    login,
    register,
    logout,
    patch: apply,
    logError,
    notify,
  };

  return <AdminCtx.Provider value={value}>{children}</AdminCtx.Provider>;
}

export function useAdmin() {
  const ctx = useContext(AdminCtx);
  if (!ctx) throw new Error("useAdmin outside provider");
  return ctx;
}
