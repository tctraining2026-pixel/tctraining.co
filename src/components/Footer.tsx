import { Link } from "react-router-dom";
import { useBrand, waLink } from "../admin/brand";
import { usePublicMenu } from "../admin/cms/menus";
import { useSite } from "../context/SiteContext";

export function Footer() {
  const { lang, c } = useSite();
  const brand = useBrand();
  const explore = usePublicMenu("footer");
  const legalLinks = usePublicMenu("legal");
  const extra = usePublicMenu("sidebar");
  const year = new Date().getFullYear();
  const offices = (["ksa", "egypt"] as const)
    .filter((id) => brand[id].enabled)
    .map((id) => ({
      id,
      title: id === "ksa" ? c.countryKsa : c.countryEg,
      office: brand[id],
    }));
  const socials = (
    [
      ["twitter", "X"],
      ["linkedin", "LinkedIn"],
      ["instagram", lang === "ar" ? "إنستغرام" : "Instagram"],
      ["youtube", lang === "ar" ? "يوتيوب" : "YouTube"],
    ] as const
  ).filter(([key]) => brand.social[key]);
  const whatsapp = waLink(brand.social.whatsapp);

  return (
    <footer className="bg-navy-deep text-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <img src={brand.logo} alt="" className="h-12 w-12 rounded bg-paper object-contain p-1" />
            <div>
              <p className="font-bold">{lang === "ar" ? brand.brandAr : brand.brandEn}</p>
              <p className="mt-1 text-sm text-gold">{lang === "ar" ? brand.sloganAr : brand.sloganEn}</p>
            </div>
          </div>
          <p className="mt-4 max-w-md text-sm leading-7 text-cream/75">
            {lang === "ar" ? brand.partnerLineAr : brand.partnerLineEn}
          </p>
          <p className="mt-3 text-xs text-cream/50">{lang === "ar" ? brand.footerLegalAr : brand.footerLegalEn}</p>
          {socials.length || whatsapp ? (
            <ul className="mt-4 flex flex-wrap gap-3 text-sm text-gold">
              {socials.map(([key, label]) => (
                <li key={key}>
                  <a href={brand.social[key]} target="_blank" rel="noreferrer" className="hover:underline">
                    {label}
                  </a>
                </li>
              ))}
              {whatsapp ? (
                <li>
                  <a href={whatsapp} target="_blank" rel="noreferrer" className="hover:underline">
                    WhatsApp
                  </a>
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold text-gold">{lang === "ar" ? "تصفح" : "Explore"}</p>
          <ul className="space-y-2 text-sm text-cream/80">
            {explore.map((item) => (
              <li key={item.id}>
                {item.target === "_blank" || item.to.startsWith("http") ? (
                  <a href={item.to} target="_blank" rel="noreferrer" className="hover:text-gold">
                    {item.label}
                  </a>
                ) : (
                  <Link to={item.to} className="hover:text-gold">
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          {extra.length ? (
            <ul className="mt-6 space-y-2 text-sm text-cream/80">
              {extra.map((item) => (
                <li key={item.id}>
                  <Link to={item.to} className="hover:text-gold">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="space-y-6">
          {offices.map(({ id, title, office }) => (
            <div key={id}>
              <p className="mb-2 text-sm font-semibold text-gold">{title}</p>
              <ul className="space-y-1 text-sm leading-6 text-cream/80">
                <li>{lang === "ar" ? office.addressAr : office.addressEn}</li>
                <li>{office.phone}</li>
                <li>{office.email}</li>
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 text-xs text-cream/50 sm:flex-row sm:justify-between">
          <span>
            © {year} {lang === "ar" ? brand.shortAr : brand.shortEn}.{" "}
            {lang === "ar" ? brand.rightsAr : brand.rightsEn}.
          </span>
          <span className="flex flex-wrap gap-3">
            {legalLinks.map((item) => (
              <Link key={item.id} to={item.to} className="hover:text-gold">
                {item.label}
              </Link>
            ))}
            {!legalLinks.length ? (
              <span>
                {lang === "ar" ? "الاستشارات عبر" : "Consulting via"}{" "}
                {lang === "ar" ? brand.instituteAr : brand.instituteEn}
              </span>
            ) : null}
          </span>
        </div>
      </div>
    </footer>
  );
}
