import { useAdmin } from "./context";
import type { SiteIdentity } from "./types";

export function useBrand(): SiteIdentity {
  return useAdmin().state.settings.site;
}

function shade(hex: string, amt: number) {
  const raw = hex.replace("#", "");
  const full = raw.length === 3 ? raw.split("").map((c) => c + c).join("") : raw;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return hex;
  const clamp = (v: number) => Math.max(0, Math.min(255, v + amt));
  const r = clamp((num >> 16) & 255);
  const g = clamp((num >> 8) & 255);
  const b = clamp(num & 255);
  return `#${[r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}

export function applyBrandColors(colors: SiteIdentity["colors"]) {
  const root = document.documentElement;
  root.style.setProperty("--color-navy", colors.navy);
  root.style.setProperty("--color-navy-deep", shade(colors.navy, -18));
  root.style.setProperty("--color-navy-soft", shade(colors.navy, 22));
  root.style.setProperty("--color-gold", colors.gold);
  root.style.setProperty("--color-gold-dark", shade(colors.gold, -28));
  root.style.setProperty("--color-cream", colors.cream);
}

export function waLink(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : "";
}
