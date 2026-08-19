import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink } from "react-router-dom";
import { useBrand } from "../admin/brand";
import { usePublicMenu, type PublicLink } from "../admin/cms/menus";
import { useSite } from "../context/SiteContext";

function isExt(item: PublicLink) {
  return item.target === "_blank" || /^https?:\/\//.test(item.to);
}

export function Header() {
  const { lang, setLang, c } = useSite();
  const brand = useBrand();
  const [open, setOpen] = useState(false);
  const desktop = usePublicMenu("header");
  const mobile = usePublicMenu("mobile");
  const links = desktop;
  const mobileLinks = mobile.flatMap((item) => [item, ...item.children.map((ch) => ({ ...ch, label: `— ${ch.label}` }))]);
  const short = lang === "ar" ? brand.shortAr : brand.shortEn;
  const line = lang === "ar" ? brand.lineAr : brand.lineEn;
  const slogan = lang === "ar" ? brand.sloganAr : brand.sloganEn;

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const langSwitch = (variant: "mobile" | "desktop") =>
    brand.showLangSwitch ? (
      <div
        className={
          variant === "mobile"
            ? "flex text-sm"
            : "hidden overflow-hidden border border-navy/15 text-xs lg:flex"
        }
      >
        <button
          type="button"
          onClick={() => setLang("ar")}
          className={
            variant === "mobile"
              ? `flex-1 py-2.5 ${lang === "ar" ? "bg-gold text-navy-deep" : "border border-cream/20 text-cream"}`
              : `px-2.5 py-1.5 ${lang === "ar" ? "bg-gold text-navy-deep" : "text-navy"}`
          }
        >
          {variant === "mobile" ? "العربية" : "ع"}
        </button>
        <button
          type="button"
          onClick={() => setLang("en")}
          className={
            variant === "mobile"
              ? `flex-1 py-2.5 ${lang === "en" ? "bg-gold text-navy-deep" : "border border-cream/20 text-cream"}`
              : `px-2.5 py-1.5 ${lang === "en" ? "bg-gold text-navy-deep" : "text-navy"}`
          }
        >
          {variant === "mobile" ? "English" : "EN"}
        </button>
      </div>
    ) : null;

  const menu = open
    ? createPortal(
        <div className="fixed inset-0 z-[100] flex h-svh flex-col bg-navy-deep text-cream lg:hidden">
          <div className="absolute inset-0 geo-bg opacity-15" />
          <div className="relative flex items-center justify-between px-5 pt-5 pb-4">
            <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
              <img src={brand.logo} alt="" className="h-11 w-11 bg-paper object-contain p-0.5" />
              <span>
                <span className="block text-base font-bold">{short}</span>
                <span className="mt-0.5 block text-[11px] text-gold">{slogan}</span>
              </span>
            </Link>
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center border border-cream/25 text-2xl leading-none"
              onClick={() => setOpen(false)}
              aria-label={lang === "ar" ? "إغلاق" : "Close"}
            >
              ×
            </button>
          </div>
          <div className="relative mx-5 h-px bg-gold/50" />

          <nav className="relative flex min-h-0 flex-1 flex-col justify-center overflow-y-auto px-2">
            {mobileLinks.map((item, i) => {
              const cls = (active: boolean) =>
                `flex items-center justify-between border-b border-cream/10 px-4 py-3.5 ${active ? "bg-navy-soft" : ""}`;
              const inner = (active: boolean) => (
                <>
                  <span className="flex items-center gap-4">
                    <span className={`text-xs font-bold ${active ? "text-gold" : "text-gold/70"}`}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={`text-lg ${active ? "font-bold text-gold" : "text-cream"}`}>{item.label}</span>
                  </span>
                  <span className={active ? "text-gold" : "text-cream/35"}>›</span>
                </>
              );
              return isExt(item) ? (
                <a key={item.id} href={item.to} target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className={cls(false)}>
                  {inner(false)}
                </a>
              ) : (
                <NavLink
                  key={item.id}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) => cls(isActive)}
                >
                  {({ isActive }) => inner(isActive)}
                </NavLink>
              );
            })}
          </nav>

          <div className="relative px-5 pb-6 pt-3">
            <Link
              to="/contact"
              onClick={() => setOpen(false)}
              className="mb-4 flex items-center justify-between bg-gold px-4 py-3 text-sm font-semibold text-navy-deep"
            >
              <span>{c.ctaContact}</span>
              <span>›</span>
            </Link>
            <p className="mb-3 text-center text-xs text-cream/50">{c.presence}</p>
            {langSwitch("mobile")}
          </div>
        </div>,
        document.body,
      )
    : null;

  return (
    <header className="sticky top-0 z-40 border-b border-navy/10 bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex min-w-0 items-center gap-2.5" onClick={() => setOpen(false)}>
          <img src={brand.logo} alt="" className="h-10 w-10 shrink-0 object-contain md:h-12 md:w-12" />
          <span className="leading-tight">
            <span className="block text-sm font-bold text-navy">{short}</span>
            <span className="block max-w-44 text-[11px] leading-4 text-muted">{line}</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-4 lg:flex">
          {links.map((item) =>
            item.children.length ? (
              <div key={item.id} className="group relative">
                <span className="cursor-default text-sm text-muted">{item.label}</span>
                <div className="invisible absolute top-full z-50 min-w-44 bg-paper py-2 opacity-0 shadow-lg ring-1 ring-navy/10 group-hover:visible group-hover:opacity-100">
                  {item.children.map((ch) =>
                    isExt(ch) ? (
                      <a key={ch.id} href={ch.to} target="_blank" rel="noreferrer" className="block px-4 py-2 text-sm text-navy hover:bg-cream">
                        {ch.label}
                      </a>
                    ) : (
                      <NavLink key={ch.id} to={ch.to} className="block px-4 py-2 text-sm text-navy hover:bg-cream">
                        {ch.label}
                      </NavLink>
                    ),
                  )}
                </div>
              </div>
            ) : item.highlight ? (
              isExt(item) ? (
                <a key={item.id} href={item.to} target="_blank" rel="noreferrer" className="bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep">
                  {item.label}
                </a>
              ) : (
                <NavLink key={item.id} to={item.to} className="bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep">
                  {item.label}
                </NavLink>
              )
            ) : isExt(item) ? (
              <a key={item.id} href={item.to} target="_blank" rel="noreferrer" className="text-sm text-muted hover:text-navy">
                {item.label}
              </a>
            ) : (
              <NavLink
                key={item.id}
                to={item.to}
                className={({ isActive }) => `text-sm ${isActive ? "font-semibold text-navy" : "text-muted hover:text-navy"}`}
              >
                {item.label}
              </NavLink>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          {langSwitch("desktop")}

          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center border border-navy/15 text-navy lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? (lang === "ar" ? "إغلاق" : "Close") : lang === "ar" ? "القائمة" : "Menu"}
          >
            <span className="flex w-4 flex-col gap-1">
              <span className={`h-px bg-navy transition ${open ? "translate-y-1 rotate-45" : ""}`} />
              <span className={`h-px bg-navy transition ${open ? "opacity-0" : ""}`} />
              <span className={`h-px bg-navy transition ${open ? "-translate-y-1 -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>
      {menu}
    </header>
  );
}
