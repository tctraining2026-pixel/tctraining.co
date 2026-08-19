import { useMemo } from "react";
import { useSite } from "../../context/SiteContext";
import { useAdmin } from "../context";
import type { MenuLocation } from "../types";
import { fallbackNav, hydrateMenuItem, toPublic, type PublicLink } from "./menuModel";

export {
  CORE_LINKS,
  LOC_LABEL,
  countItems,
  fallbackNav,
  hydrateMenu,
  hydrateMenuItem,
  newItem,
  pageLinks,
  toPublic,
  type PublicLink,
} from "./menuModel";

export function usePublicMenu(location: MenuLocation): PublicLink[] {
  const { state } = useAdmin();
  const { lang } = useSite();
  return useMemo(() => {
    const menus = state.menus.filter((m) => (m.location ?? "header") === location && m.enabled !== false);
    const items = menus.flatMap((m) => (m.items ?? []).map((i) => hydrateMenuItem(i)));
    const links = toPublic(items, lang);
    if (location === "header" && !links.length) return fallbackNav(lang);
    if (location === "mobile" && !links.length) {
      const header = state.menus.filter((m) => m.location === "header" && m.enabled !== false);
      const headerItems = header.flatMap((m) => (m.items ?? []).map((i) => hydrateMenuItem(i)));
      const fromHeader = toPublic(headerItems, lang);
      return fromHeader.length ? fromHeader : fallbackNav(lang);
    }
    if (location === "footer" && !links.length) return fallbackNav(lang);
    return links;
  }, [state.menus, lang, location]);
}
