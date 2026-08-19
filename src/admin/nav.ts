import type { ComponentType } from "react";
import { builtinTemplates } from "./cms/catalog";
import type { AdminState, Permission } from "./types";
import {
  IconAd,
  IconAlert,
  IconBell,
  IconBug,
  IconChart,
  IconCloud,
  IconCog,
  IconDash,
  IconGlobe,
  IconImage,
  IconLayout,
  IconLink,
  IconMap,
  IconMenu,
  IconPage,
  IconPen,
  IconSeo,
  IconShield,
  IconTicket,
  IconTrack,
  IconUsers,
} from "./icons";

export type NavItem = {
  to: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  perm?: Permission;
  hint: string;
};

export const navGroups: { title: string; items: NavItem[] }[] = [
  {
    title: "المراقبة",
    items: [
      { to: "/admin", label: "لوحة المعلومات", icon: IconDash, perm: "dashboard", hint: "الملخص العام" },
      { to: "/admin/analytics", label: "الإحصائيات", icon: IconChart, perm: "monitor", hint: "أداء الزيارات" },
      { to: "/admin/tracking", label: "التتبع الذكي", icon: IconTrack, perm: "monitor", hint: "مسارات التحويل" },
      { to: "/admin/notifications", label: "الإشعارات", icon: IconBell, perm: "monitor", hint: "تنبيهات فورية" },
      { to: "/admin/alerts", label: "التنبيهات", icon: IconAlert, perm: "monitor", hint: "حالة لطيفة" },
      { to: "/admin/errors", label: "راصد الأخطاء", icon: IconBug, perm: "monitor", hint: "تجميع وتتبع" },
    ],
  },
  {
    title: "المحتوى",
    items: [
      { to: "/admin/pages", label: "الصفحات", icon: IconPage, perm: "content", hint: "بناء مباشر" },
      { to: "/admin/templates", label: "قوالب الصفحات", icon: IconLayout, perm: "content", hint: "مكتبة غنية" },
      { to: "/admin/menus", label: "القوائم", icon: IconMenu, perm: "content", hint: "رأس وتذييل وجوال" },
      { to: "/admin/blog", label: "المدونة", icon: IconPen, perm: "blog", hint: "تحرير ونشر" },
      { to: "/admin/ads", label: "الإعلانات", icon: IconAd, perm: "ads", hint: "بنرات ومواضع" },
      { to: "/admin/media", label: "الوسائط", icon: IconImage, perm: "media", hint: "معرض الصور" },
    ],
  },
  {
    title: "السيو والتسويق",
    items: [
      { to: "/admin/seo", label: "السيو الذكي", icon: IconSeo, perm: "seo", hint: "عناوين ووصف" },
      { to: "/admin/robots", label: "Robots", icon: IconGlobe, perm: "seo", hint: "ملف الفهرسة" },
      { to: "/admin/sitemap", label: "خريطة الموقع", icon: IconMap, perm: "seo", hint: "توليد تلقائي" },
      { to: "/admin/redirects", label: "تحويل الروابط", icon: IconLink, perm: "seo", hint: "301 / 302" },
    ],
  },
  {
    title: "النظام",
    items: [
      { to: "/admin/users", label: "المستخدمون", icon: IconUsers, perm: "users", hint: "حسابات وصور" },
      { to: "/admin/roles", label: "الصلاحيات", icon: IconShield, perm: "users", hint: "أدوار دقيقة" },
      { to: "/admin/tickets", label: "التذاكر", icon: IconTicket, perm: "tickets", hint: "التواصل معنا" },
      { to: "/admin/settings", label: "إعدادات الموقع", icon: IconCog, perm: "settings", hint: "الهوية والمكاتب" },
      { to: "/admin/security", label: "الحماية", icon: IconShield, perm: "settings", hint: "كل طبقات الحماية" },
      { to: "/admin/cloudflare", label: "Cloudflare", icon: IconCloud, perm: "settings", hint: "الوكيل والكاش" },
    ],
  },
];

export function allNavItems() {
  return navGroups.flatMap((g) => g.items);
}

export type Snapshot = {
  todayVisits: number;
  uniqueToday: number;
  weekVisits: number;
  postsLive: number;
  postsAll: number;
  pagesLive: number;
  pagesAll: number;
  templates: number;
  menus: number;
  adsLive: number;
  media: number;
  unread: number;
  errors: number;
  ticketsOpen: number;
  users: number;
  redirects: number;
  cats: number;
  seoReady: number;
  seoTotal: number;
  maintenance: boolean;
  proxy: boolean;
  captcha: boolean;
  trackingId: string;
  siteName: string;
};

export function snapshot(s: AdminState): Snapshot {
  const today = s.visits[s.visits.length - 1];
  const seoItems = [...s.pages, ...s.posts];
  const seoReady = seoItems.filter((p) => p.seoTitle && p.seoDesc).length;
  return {
    todayVisits: today?.count ?? 0,
    uniqueToday: today?.unique ?? 0,
    weekVisits: s.visits.reduce((a, v) => a + v.count, 0),
    postsLive: s.posts.filter((p) => p.published).length,
    postsAll: s.posts.length,
    pagesLive: s.pages.filter((p) => p.published).length,
    pagesAll: s.pages.length,
    templates: builtinTemplates().length + (s.pageTemplates?.length ?? 0),
    menus: s.menus.length,
    adsLive: s.ads.filter((a) => a.active).length,
    media: s.media.length,
    unread: s.notices.filter((n) => !n.read).length,
    errors: s.errors.filter((e) => (e.status ?? "open") === "open").length,
    ticketsOpen: s.tickets.filter((t) => t.status !== "closed").length,
    users: s.users.filter((u) => u.active).length,
    redirects: s.redirects.length,
    cats: s.categories.length,
    seoReady,
    seoTotal: seoItems.length,
    maintenance: s.settings.security.maintenance,
    proxy: s.settings.cloudflare.proxy,
    captcha: s.settings.security.captcha,
    trackingId: s.settings.trackingId,
    siteName: s.settings.siteName,
  };
}

export function moduleMeta(s: Snapshot): Record<string, { value: string; tone: "ok" | "warn" | "off" }> {
  return {
    "/admin": { value: `${s.todayVisits} زيارة اليوم`, tone: "ok" },
    "/admin/analytics": { value: `${s.weekVisits} / 14 يوم`, tone: "ok" },
    "/admin/tracking": { value: s.trackingId || "غير مربوط", tone: s.trackingId ? "ok" : "warn" },
    "/admin/notifications": { value: `${s.unread} غير مقروء`, tone: s.unread ? "warn" : "ok" },
    "/admin/alerts": { value: "عرض لطيف", tone: "ok" },
    "/admin/errors": { value: s.errors ? `${s.errors} خطأ` : "مستقر", tone: s.errors ? "warn" : "ok" },
    "/admin/pages": { value: `${s.pagesLive}/${s.pagesAll} منشور`, tone: "ok" },
    "/admin/templates": { value: `${s.templates} قالب`, tone: "ok" },
    "/admin/menus": { value: `${s.menus} قوائم`, tone: "ok" },
    "/admin/blog": { value: `${s.postsLive} مقال · ${s.cats} قسم`, tone: "ok" },
    "/admin/ads": { value: `${s.adsLive} نشط`, tone: s.adsLive ? "ok" : "off" },
    "/admin/media": { value: `${s.media} ملف`, tone: "ok" },
    "/admin/seo": { value: `${s.seoReady}/${s.seoTotal} جاهز`, tone: s.seoReady === s.seoTotal ? "ok" : "warn" },
    "/admin/robots": { value: "ملف جاهز", tone: "ok" },
    "/admin/sitemap": { value: "توليد تلقائي", tone: "ok" },
    "/admin/redirects": { value: `${s.redirects} تحويل`, tone: "ok" },
    "/admin/users": { value: `${s.users} حساب`, tone: "ok" },
    "/admin/roles": { value: "5 أدوار", tone: "ok" },
    "/admin/tickets": { value: `${s.ticketsOpen} مفتوحة`, tone: s.ticketsOpen ? "warn" : "ok" },
    "/admin/settings": { value: s.siteName.split(" ")[0], tone: "ok" },
    "/admin/security": {
      value: s.maintenance ? "صيانة" : s.captcha ? "محمي" : "أساسي",
      tone: s.maintenance ? "warn" : s.captcha ? "ok" : "off",
    },
    "/admin/cloudflare": { value: s.proxy ? "بروكسي جاهز" : "غير مفعّل", tone: s.proxy ? "ok" : "off" },
  };
}

export function sidebarBadge(to: string, s: Snapshot): number {
  if (to === "/admin/notifications") return s.unread;
  if (to === "/admin/errors") return s.errors;
  if (to === "/admin/tickets") return s.ticketsOpen;
  return 0;
}
