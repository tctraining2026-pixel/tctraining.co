import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { applyBrandColors, useBrand } from "../admin/brand";
import { useAdmin } from "../admin/context";
import { hourCount, overHourLimit, pathBlocked } from "../admin/security";
import { useSite } from "../context/SiteContext";
import { PublicState } from "../design/ui";
import { SiteFooter } from "./site/SiteFooter";
import { SiteHeader } from "./site/SiteHeader";

function GuardScreen({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-navy-deep px-6 text-center text-cream">
      <img src="/brand/logo.png" alt="" className="mb-6 h-16 w-16 rounded-2xl bg-paper object-contain p-1" />
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-4 max-w-md leading-8 text-cream/75">{body}</p>
    </div>
  );
}

export function Layout() {
  const brand = useBrand();
  const { state } = useAdmin();
  const { lang } = useSite();
  const loc = useLocation();
  const sec = state.settings.security;
  const maintenance = sec.maintenance;
  const locked = maintenance && sec.lockPublic;
  const visitBlocked = sec.blockOnVisitLimit && overHourLimit(hourCount("visit"), sec.maxVisitsPerHour);
  const blocked = pathBlocked(loc.pathname, sec.blockedPaths);

  useEffect(() => {
    applyBrandColors(brand.colors);
  }, [brand.colors]);

  useEffect(() => {
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.setAttribute("name", "robots");
      document.head.appendChild(robots);
    }
    robots.setAttribute("content", state.settings.seo.indexable ? "index,follow" : "noindex,nofollow");
  }, [state.settings.seo.indexable]);

  useEffect(() => {
    const onContext = (e: MouseEvent) => {
      if (sec.disableRightClick) e.preventDefault();
    };
    const onCopy = (e: ClipboardEvent) => {
      if (sec.disableCopy) e.preventDefault();
    };
    const onSelect = (e: Event) => {
      if (sec.disableSelect) e.preventDefault();
    };
    document.addEventListener("contextmenu", onContext);
    document.addEventListener("copy", onCopy);
    document.addEventListener("selectstart", onSelect);
    const prevUserSelect = document.body.style.userSelect;
    if (sec.disableSelect) document.body.style.userSelect = "none";
    return () => {
      document.removeEventListener("contextmenu", onContext);
      document.removeEventListener("copy", onCopy);
      document.removeEventListener("selectstart", onSelect);
      document.body.style.userSelect = prevUserSelect;
    };
  }, [sec.disableRightClick, sec.disableCopy, sec.disableSelect]);

  if (locked) {
    return (
      <GuardScreen
        title={lang === "ar" ? "صيانة" : "Maintenance"}
        body={lang === "ar" ? sec.maintenanceAr : sec.maintenanceEn}
      />
    );
  }

  if (visitBlocked) {
    return (
      <GuardScreen
        title={lang === "ar" ? "تم تجاوز الحد" : "Limit reached"}
        body={
          lang === "ar"
            ? "تجاوزت هذه الجلسة حد الزيارات المسموح. حاول لاحقًا."
            : "This session exceeded the allowed visit limit. Try again later."
        }
      />
    );
  }

  const home = loc.pathname === "/";

  return (
    <PublicState>
      <div className="flex min-h-svh flex-col">
        {maintenance ? (
          <div className="bg-gold px-4 py-2 text-center text-sm font-semibold text-navy-deep">
            {lang === "ar" ? sec.maintenanceAr : sec.maintenanceEn}
          </div>
        ) : null}
        <SiteHeader />
        <main className={home ? undefined : "subpage"}>
          {blocked ? (
            <GuardScreen
              title={lang === "ar" ? "غير متاح" : "Unavailable"}
              body={
                lang === "ar"
                  ? "هذا المسار محظور من إعدادات الحماية."
                  : "This path is blocked by the security settings."
              }
            />
          ) : (
            <Outlet />
          )}
        </main>
        <SiteFooter />
      </div>
    </PublicState>
  );
}
