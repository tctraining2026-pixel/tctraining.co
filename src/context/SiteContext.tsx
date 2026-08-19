import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useBrand } from "../admin/brand";
import { t, type Lang } from "../data/content";

type SiteContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  dir: "rtl" | "ltr";
  c: ReturnType<typeof t>;
};

const SiteContext = createContext<SiteContextValue | null>(null);

function readStoredLang(): Lang | null {
  const value = localStorage.getItem("tanweer-lang");
  return value === "en" || value === "ar" ? value : null;
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const brand = useBrand();
  const [lang, setLangState] = useState<Lang>("ar");

  useEffect(() => {
    setLangState(readStoredLang() ?? brand.defaultLang);
    localStorage.removeItem("tanweer-country");
  }, [brand.defaultLang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    const slogan = lang === "ar" ? brand.sloganAr : brand.sloganEn;
    document.title = (lang === "ar" ? brand.brandAr : brand.brandEn) + (slogan ? ` | ${slogan}` : "");
  }, [lang, brand.brandAr, brand.brandEn, brand.sloganAr, brand.sloganEn]);

  const setLang = useCallback((next: Lang) => {
    localStorage.setItem("tanweer-lang", next);
    setLangState(next);
  }, []);

  const value = useMemo<SiteContextValue>(
    () => ({
      lang,
      setLang,
      dir: lang === "ar" ? "rtl" : "ltr",
      c: t(lang),
    }),
    [lang, setLang],
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used within SiteProvider");
  return ctx;
}
