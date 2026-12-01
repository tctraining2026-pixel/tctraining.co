import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import content from "./content.json";
import { useSite } from "../context/SiteContext";

export type ThemeName = "light" | "dark";
export type ServiceKind = "training" | "consulting";

type PublicStateValue = {
  theme: ThemeName;
  toggleTheme: () => void;
  service: ServiceKind;
  setService: (kind: ServiceKind) => void;
  privacy: boolean;
  setPrivacy: (open: boolean) => void;
};

const PublicStateContext = createContext<PublicStateValue | null>(null);

function initialTheme(): ThemeName {
  const stored = localStorage.getItem("tanweer-theme");
  if (stored === "dark" || stored === "light") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function PublicState({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeName>(initialTheme);
  const [service, setService] = useState<ServiceKind>("training");
  const [privacy, setPrivacy] = useState(false);

  useEffect(() => {
    if (document.documentElement.classList.contains("admin-mode")) return;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("tanweer-theme", theme);
  }, [theme]);

  const value = useMemo<PublicStateValue>(
    () => ({
      theme,
      toggleTheme: () => setTheme((current) => (current === "dark" ? "light" : "dark")),
      service,
      setService,
      privacy,
      setPrivacy,
    }),
    [theme, service, privacy],
  );

  return <PublicStateContext.Provider value={value}>{children}</PublicStateContext.Provider>;
}

export function usePublicState() {
  const ctx = useContext(PublicStateContext);
  if (!ctx) throw new Error("usePublicState must be used within PublicState");
  return ctx;
}

export function useDesign() {
  const { lang } = useSite();
  const t = content.I18N[lang];
  return { lang, t, content };
}

export function pad(n: number) {
  return String(n).padStart(2, "0");
}
