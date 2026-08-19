import type { AdminState, SecurityEvent, SecuritySettings } from "./types";
import { uid } from "./store";

export type AuthResult = "ok" | "bad" | "locked" | "email" | "off" | "weak" | "exists";

const VISIT_KEY = "tw-visits-hour";
const FORM_KEY = "tw-forms-hour";
const LOCK_KEY = "tw-login-lock";
const ACTIVITY_KEY = "tw-admin-activity";

type HourBucket = { n: number; at: number };
type LockMap = Record<string, { n: number; until: number }>;

function readBucket(key: string): HourBucket {
  try {
    const raw = sessionStorage.getItem(key);
    const data = raw ? (JSON.parse(raw) as HourBucket) : { n: 0, at: Date.now() };
    if (Date.now() - data.at > 3600000) return { n: 0, at: Date.now() };
    return data;
  } catch {
    return { n: 0, at: Date.now() };
  }
}

function writeBucket(key: string, data: HourBucket) {
  sessionStorage.setItem(key, JSON.stringify(data));
}

export function bumpHourCount(key: "visit" | "form") {
  const store = key === "visit" ? VISIT_KEY : FORM_KEY;
  const data = readBucket(store);
  data.n += 1;
  writeBucket(store, data);
  return data.n;
}

export function hourCount(key: "visit" | "form") {
  return readBucket(key === "visit" ? VISIT_KEY : FORM_KEY).n;
}

export function overHourLimit(count: number, max: number) {
  return max > 0 && count > max;
}

function readLocks(): LockMap {
  try {
    return JSON.parse(localStorage.getItem(LOCK_KEY) || "{}") as LockMap;
  } catch {
    return {};
  }
}

export function isLoginLocked(email: string) {
  const row = readLocks()[email.toLowerCase()];
  return Boolean(row && row.until > Date.now());
}

export function recordLoginFail(email: string, maxAttempts: number, lockMinutes: number) {
  const key = email.toLowerCase();
  const all = readLocks();
  const row = all[key] && all[key].until > Date.now() ? all[key] : { n: 0, until: 0 };
  row.n += 1;
  const shouldLock = maxAttempts > 0 && row.n >= maxAttempts;
  if (shouldLock) row.until = Date.now() + Math.max(1, lockMinutes) * 60000;
  all[key] = row;
  localStorage.setItem(LOCK_KEY, JSON.stringify(all));
  return shouldLock;
}

export function clearLoginFail(email: string) {
  const all = readLocks();
  delete all[email.toLowerCase()];
  localStorage.setItem(LOCK_KEY, JSON.stringify(all));
}

export function touchActivity() {
  localStorage.setItem(ACTIVITY_KEY, String(Date.now()));
}

export function activityAgeMs() {
  return Date.now() - Number(localStorage.getItem(ACTIVITY_KEY) || Date.now());
}

export function passwordIssue(password: string, sec: SecuritySettings): string | null {
  if (password.length < sec.minPasswordLength) {
    return `كلمة المرور ${sec.minPasswordLength} أحرف على الأقل`;
  }
  if (sec.requireStrongPassword) {
    const ok = /[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password);
    if (!ok) return "كلمة المرور تحتاج حرفًا كبيرًا وصغيرًا ورقمًا";
  }
  return null;
}

export function emailAllowed(email: string, allowed: string[]) {
  if (!allowed.length) return true;
  return allowed.some((item) => item.trim().toLowerCase() === email.toLowerCase());
}

export function pathBlocked(pathname: string, rules: string[]) {
  return rules.some((raw) => {
    const rule = raw.trim();
    if (!rule) return false;
    if (rule.endsWith("*")) return pathname.startsWith(rule.slice(0, -1));
    return pathname === rule;
  });
}

export function hasBlockedWord(text: string, words: string[]) {
  const hay = text.toLowerCase();
  return words.some((w) => w.trim() && hay.includes(w.trim().toLowerCase()));
}

export function pushSecurityEvent(state: AdminState, type: SecurityEvent["type"], message: string) {
  state.settings.security.events.unshift({
    id: uid("sec"),
    at: new Date().toISOString(),
    type,
    message,
  });
  state.settings.security.events = state.settings.security.events.slice(0, 60);
}

export function applyBrowserHeaders(sec: SecuritySettings) {
  const head = document.head;
  const set = (name: string, content: string, http = false) => {
    const sel = http ? `meta[http-equiv="${name}"]` : `meta[name="${name}"]`;
    let el = head.querySelector(sel);
    if (!el) {
      el = document.createElement("meta");
      if (http) el.setAttribute("http-equiv", name);
      else el.setAttribute("name", name);
      head.appendChild(el);
    }
    el.setAttribute("content", content);
  };
  set("referrer", sec.noReferrer ? "no-referrer" : "strict-origin-when-cross-origin");
  if (sec.blockIframe) {
    set("X-Frame-Options", "DENY", true);
    set("Content-Security-Policy", "frame-ancestors 'none'", true);
  }
}

export function enforceHttps(enabled: boolean) {
  if (!enabled || location.protocol !== "http:") return;
  const host = location.hostname;
  if (host === "localhost" || host === "127.0.0.1") return;
  location.replace(`https:${location.href.slice(location.protocol.length)}`);
}

export const AUTH_MSG: Record<Exclude<AuthResult, "ok">, string> = {
  bad: "بيانات الدخول غير صحيحة أو الحساب موقوف.",
  locked: "الحساب مقفل مؤقتًا بعد محاولات متكررة. حاول لاحقًا.",
  email: "هذا البريد غير مسموح له بالدخول.",
  off: "إنشاء الحسابات العامة مغلق من الحماية.",
  weak: "كلمة المرور لا تستوفي سياسة الحماية.",
  exists: "هذا البريد مسجّل مسبقًا.",
};
