import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useBrand } from "../../admin/brand";
import { Icon } from "../../design/icons";
import { useDesign, usePublicState } from "../../design/ui";

export function SiteFooter() {
  const { lang, t } = useDesign();
  const brand = useBrand();
  const { privacy, setPrivacy } = usePublicState();
  const dialog = useRef<HTMLDialogElement>(null);
  const [showTop, setShowTop] = useState(false);
  const ksa = brand.ksa;
  const eg = brand.egypt;
  const ksaAddr = lang === "ar" ? ksa.addressAr : ksa.addressEn;
  const egAddr = lang === "ar" ? eg.addressAr : eg.addressEn;

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (privacy && !node.open) node.showModal();
    if (!privacy && node.open) node.close();
  }, [privacy]);

  return (
    <>
      <footer className="site pattern-bg">
        <div className="wrap">
          <div className="foot-grid">
            <div className="foot-brand">
              <img src="/design/logo.png" alt="" />
              <div className="fb-name">{t.brandFull}</div>
              <p>{t.footAbout}</p>
            </div>
            <div>
              <h4>{t.footBrowse}</h4>
              <ul>
                <li>
                  <Link to="/#sectors">{t.navSectors}</Link>
                </li>
                <li>
                  <Link to="/#programmes">{t.navProgrammes}</Link>
                </li>
                <li>
                  <Link to="/#blog">{t.navBlog}</Link>
                </li>
                <li>
                  <Link to="/#contact">{t.navContact}</Link>
                </li>
              </ul>
            </div>
            <div>
              <h4>{t.ctKsaT}</h4>
              <ul className="foot-contact">
                <li>
                  <Icon name="pin" />
                  <span className="rtl-txt">{ksaAddr}</span>
                </li>
                <li>
                  <Icon name="phone" />
                  <span dir="ltr">{ksa.phone}</span>
                </li>
                {ksa.fax ? (
                  <li>
                    <Icon name="phone" />
                    <span dir="ltr">{ksa.fax}</span>
                  </li>
                ) : null}
                <li>
                  <Icon name="mail" />
                  <span>{ksa.email}</span>
                </li>
              </ul>
            </div>
            <div>
              <h4>{t.ctEgT}</h4>
              <ul className="foot-contact">
                <li>
                  <Icon name="pin" />
                  <span className="rtl-txt">{egAddr}</span>
                </li>
                <li>
                  <Icon name="phone" />
                  <span dir="ltr">{eg.phone}</span>
                </li>
                <li>
                  <Icon name="mail" />
                  <span>{eg.email}</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="foot-bottom">
            <span>{t.footRights}</span>
            <span style={{ color: "var(--gold-2)", fontWeight: 600 }}>{t.footSlogan}</span>
            <div className="fb-links">
              <Link to="/#about">{t.footAboutUs}</Link>
              <a
                href="#privacy"
                id="privacyLink"
                onClick={(event) => {
                  event.preventDefault();
                  setPrivacy(true);
                }}
              >
                {t.footPrivacy}
              </a>
            </div>
          </div>
        </div>
      </footer>

      <dialog
        className="page-dialog"
        ref={dialog}
        aria-labelledby="privacyTitle"
        onClose={() => setPrivacy(false)}
        onClick={(event) => {
          if (event.target === dialog.current) setPrivacy(false);
        }}
      >
        <button className="dlg-close" type="button" aria-label="Close" onClick={() => setPrivacy(false)}>
          <Icon name="close" />
        </button>
        <div className="dlg-in">
          <h2 id="privacyTitle">{t.pvTitle}</h2>
          <p>{t.pvIntro}</p>
          <h3>{t.pvH1}</h3>
          <p>{t.pvP1}</p>
          <h3>{t.pvH2}</h3>
          <p>{t.pvP2}</p>
          <h3>{t.pvH3}</h3>
          <p>{t.pvP3}</p>
          <h3>{t.pvH4}</h3>
          <p>{t.pvP4}</p>
        </div>
      </dialog>

      <button
        className={showTop ? "to-top show" : "to-top"}
        type="button"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        <Icon name="up" />
      </button>
    </>
  );
}
