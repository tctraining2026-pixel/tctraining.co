import type { Notice } from "../types";

export const NOTICE_TYPE_LABEL: Record<Notice["type"], string> = {
  info: "معلومة",
  success: "نجاح",
  warning: "تنبيه",
  error: "خطأ",
};

export const NOTICE_CHANNEL_LABEL: Record<NonNullable<Notice["channel"]>, string> = {
  system: "النظام",
  content: "المحتوى",
  ticket: "التذاكر",
  security: "الحماية",
};

export function noticeTone(t: Notice["type"]) {
  return t === "error" ? "red" : t === "success" ? "green" : t === "warning" ? "gold" : "navy";
}

export function noticeHref(n: Notice) {
  return n.link || `/admin/notifications?open=${n.id}`;
}

export function noticeHasTarget(n: Notice) {
  return Boolean(n.link);
}
