import type { AdminState, AppError, ErrorKind, ErrorLevel, ErrorStatus } from "./types";

export type ErrorDraft = {
  message: string;
  source?: string;
  level?: ErrorLevel;
  kind?: ErrorKind;
  stack?: string;
  url?: string;
  line?: number;
  col?: number;
  actor?: string;
  silent?: boolean;
};

export const LEVEL_LABEL: Record<ErrorLevel, string> = {
  fatal: "حرج",
  error: "خطأ",
  warning: "تحذير",
  info: "معلومة",
};

export const KIND_LABEL: Record<ErrorKind, string> = {
  js: "جافاسكربت",
  promise: "وعد مرفوض",
  network: "شبكة / مورد",
  security: "حماية",
  form: "نموذج",
  system: "نظام",
  sample: "محاكاة",
};

export const STATUS_LABEL: Record<ErrorStatus, string> = {
  open: "مفتوح",
  resolved: "محلول",
  ignored: "متجاهل",
};

export function fingerprint(message: string, source: string, kind: string) {
  const raw = `${kind}|${source}|${message.replace(/\d+/g, "#")}`;
  let h = 0;
  for (let i = 0; i < raw.length; i += 1) h = (Math.imul(31, h) + raw.charCodeAt(i)) | 0;
  return `fp-${Math.abs(h).toString(36)}`;
}

export function hydrateError(e: Partial<AppError> & Pick<AppError, "id" | "message" | "source" | "at">): AppError {
  const kind = e.kind ?? (e.source === "unhandledrejection" ? "promise" : "js");
  const level = e.level ?? "error";
  return {
    id: e.id,
    message: e.message,
    source: e.source,
    at: e.at,
    level,
    kind,
    status: e.status ?? "open",
    count: e.count ?? 1,
    lastSeen: e.lastSeen ?? e.at,
    fingerprint: e.fingerprint ?? fingerprint(e.message, e.source, kind),
    stack: e.stack,
    url: e.url,
    line: e.line,
    col: e.col,
    userAgent: e.userAgent,
    actor: e.actor,
    note: e.note,
    env: e.env,
  };
}

export function shouldIgnore(message: string, patterns: string[]) {
  const hay = message.toLowerCase();
  return patterns.some((p) => p.trim() && hay.includes(p.trim().toLowerCase()));
}

export function buildError(id: string, draft: ErrorDraft): AppError {
  const source = draft.source || "window";
  const kind = draft.kind ?? "js";
  const at = new Date().toISOString();
  const path = typeof location !== "undefined" ? location.pathname + location.search : "";
  return {
    id,
    message: draft.message || "خطأ غير معروف",
    source,
    at,
    level: draft.level ?? "error",
    kind,
    status: "open",
    count: 1,
    lastSeen: at,
    fingerprint: fingerprint(draft.message || "", source, kind),
    stack: draft.stack,
    url: draft.url || path,
    line: draft.line,
    col: draft.col,
    userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "",
    actor: draft.actor,
    env: path.startsWith("/admin") ? "admin" : "public",
  };
}

export function ingestError(state: AdminState, incoming: AppError) {
  const existing = state.errors.find((e) => e.fingerprint === incoming.fingerprint && e.status !== "ignored");
  if (existing) {
    existing.count += 1;
    existing.lastSeen = incoming.at;
    existing.stack = incoming.stack || existing.stack;
    existing.url = incoming.url || existing.url;
    existing.line = incoming.line ?? existing.line;
    existing.col = incoming.col ?? existing.col;
    existing.userAgent = incoming.userAgent || existing.userAgent;
    existing.actor = incoming.actor || existing.actor;
    if (existing.status === "resolved") existing.status = "open";
    return { isNew: false, item: existing };
  }
  state.errors.unshift(incoming);
  const max = state.settings.errorsPref?.maxKeep || 200;
  state.errors = state.errors.slice(0, max);
  return { isNew: true, item: incoming };
}

export function ago(iso: string) {
  const sec = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (sec < 45) return "الآن";
  if (sec < 3600) return `${Math.floor(sec / 60)} د`;
  if (sec < 86400) return `${Math.floor(sec / 3600)} س`;
  return `${Math.floor(sec / 86400)} ي`;
}

export function dayKey(iso: string) {
  return iso.slice(0, 10);
}

export function lastDays(n: number) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i));
    return d.toISOString().slice(0, 10);
  });
}

export function severityRank(level: ErrorLevel) {
  return { fatal: 0, error: 1, warning: 2, info: 3 }[level];
}

export function reasonText(reason: unknown) {
  if (reason instanceof Error) return { message: reason.message || reason.name, stack: reason.stack };
  if (typeof reason === "string") return { message: reason, stack: undefined };
  try {
    return { message: JSON.stringify(reason), stack: undefined };
  } catch {
    return { message: String(reason), stack: undefined };
  }
}
