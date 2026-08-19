import { nav } from "../../data/content";
import type { CmsPage, Menu, MenuItem, MenuLocation } from "../types";

export const LOC_LABEL: Record<MenuLocation, string> = {
  header: "الرأس",
  footer: "التذييل",
  mobile: "الجوال",
  legal: "روابط قانونية",
  sidebar: "عمود إضافي",
};

export const CORE_LINKS: { url: string; labelAr: string; labelEn: string; group: string }[] = [
  { url: "/", labelAr: "الرئيسية", labelEn: "Home", group: "أساسي" },
  { url: "/about", labelAr: "عن تنوير", labelEn: "About", group: "أساسي" },
  { url: "/services", labelAr: "الخدمات", labelEn: "Services", group: "أساسي" },
  { url: "/methodology", labelAr: "المنهجية", labelEn: "Methodology", group: "أساسي" },
  { url: "/programs", labelAr: "البرامج", labelEn: "Programs", group: "أساسي" },
  { url: "/sectors", labelAr: "القطاعات", labelEn: "Sectors", group: "أساسي" },
  { url: "/blog", labelAr: "المدونة", labelEn: "Blog", group: "أساسي" },
  { url: "/contact", labelAr: "تواصل", labelEn: "Contact", group: "أساسي" },
];

export function pageLinks(pages: CmsPage[]) {
  return pages
    .filter((p) => p.published)
    .map((p) => ({
      url: `/p/${p.slug}`,
      labelAr: p.title,
      labelEn: p.title,
      group: "صفحات مخصصة",
    }));
}

export function hydrateMenuItem(raw: Partial<MenuItem> & { id: string; url?: string }): MenuItem {
  const label = raw.labelAr || raw.label || "";
  const known = CORE_LINKS.find((c) => c.url === (raw.url || "/"));
  return {
    id: raw.id,
    label,
    labelAr: raw.labelAr || label,
    labelEn: raw.labelEn || known?.labelEn || label,
    url: raw.url || "/",
    visible: raw.visible !== false,
    target: raw.target ?? "_self",
    highlight: raw.highlight,
    children: (raw.children ?? []).map((c) => hydrateMenuItem(c)),
  };
}

export function hydrateMenu(raw: Partial<Menu> & Pick<Menu, "id" | "name">): Menu {
  return {
    id: raw.id,
    name: raw.name,
    location: raw.location ?? "header",
    enabled: raw.enabled !== false,
    items: (raw.items ?? []).map((i) => hydrateMenuItem(i)),
  };
}

export function newItem(partial: Partial<MenuItem> = {}): MenuItem {
  return hydrateMenuItem({
    id: `i-${Math.random().toString(36).slice(2, 9)}`,
    url: partial.url || "/",
    labelAr: partial.labelAr || partial.label || "رابط جديد",
    labelEn: partial.labelEn || "New link",
    ...partial,
  });
}

export type PublicLink = {
  id: string;
  to: string;
  label: string;
  target: "_self" | "_blank";
  highlight?: boolean;
  children: PublicLink[];
};

export function toPublic(items: MenuItem[], lang: "ar" | "en"): PublicLink[] {
  return items
    .filter((i) => i.visible)
    .map((i) => ({
      id: i.id,
      to: i.url,
      label: lang === "en" ? i.labelEn || i.labelAr : i.labelAr || i.label,
      target: i.target,
      highlight: i.highlight,
      children: toPublic(i.children ?? [], lang),
    }));
}

export function fallbackNav(lang: "ar" | "en"): PublicLink[] {
  return nav[lang].map((item, i) => ({
    id: `fb-${i}`,
    to: item.to,
    label: item.label,
    target: "_self" as const,
    children: [],
  }));
}

export function countItems(items: MenuItem[]): number {
  return items.reduce((n, i) => n + 1 + countItems(i.children ?? []), 0);
}
