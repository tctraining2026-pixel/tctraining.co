import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useBrand } from "../../admin/brand";
import { Icon } from "../../design/icons";
import { useDesign, usePublicState } from "../../design/ui";
import { useSite } from "../../context/SiteContext";

const SPY = ["home", "about", "services", "methodology", "blog", "contact"];

export function SiteHeader() {
  const { t } = useDesign();
  const { lang, setLang } = useSite();
  const brand = useBrand();
  const { theme, toggleTheme, setService } = usePublicState();
  const { pathname, hash } = useLocation();
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("home");

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (pathname !== "/") return;
    const onScroll = () => {
      let next = "home";
      for (const id of SPY) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) next = id;
      }
      setCurrent(next);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname, hash]);

  const item = (id: string, label: string) => (
    <Link to={`/#${id}`} className={pathname === "/" && current === id ? "nav-link active" : "nav-link"} onClick={() => setOpen(false)}>
      {label}
    </Link>
  );

  return (
    <>
      <header className="site">
        <div className="wrap header-in">
          <Link className="brand" to="/#home" aria-label="Tanweer — Home">
            <img src="/design/logo-light.png" alt="" />
            <span>
              <span className="b-name">{t.brandName}</span>
              <span className="b-sub" style={{ display: "block" }}>
                {t.brandSub}
              </span>
            </span>
          </Link>
          <nav className="main" aria-label="Primary">
            <ul>
              <li>{item("home", t.navHome)}</li>
              <li>{item("about", t.navAbout)}</li>
              <li className="has-drop">
                <Link to="/#services" className={pathname === "/" && current === "services" ? "nav-link active" : "nav-link"} aria-haspopup="true">
                  <span>{t.navServices}</span>
                  <Icon name="chev" className="chev" />
                </Link>
                <div className="drop">
                  <Link to="/#services" onClick={() => setService("training")}>
                    {t.navTraining}
                  </Link>
                  <Link to="/#consulting" onClick={() => setService("consulting")}>
                    {t.navConsulting}
                  </Link>
                  <Link to="/#programmes">{t.navProgrammes}</Link>
                  <Link to="/#sectors">{t.navSectors}</Link>
                </div>
              </li>
              <li>{item("methodology", t.navMethod)}</li>
              <li>{item("blog", t.navBlog)}</li>
              <li>{item("contact", t.navContact)}</li>
            </ul>
          </nav>
          <div className="header-tools">
            {brand.showLangSwitch ? (
              <button className="tool-btn" type="button" aria-label="Switch language" onClick={() => setLang(lang === "ar" ? "en" : "ar")}>
                {lang === "ar" ? "EN" : "عربي"}
              </button>
            ) : null}
            <button className="tool-btn" type="button" aria-label="Toggle dark mode" onClick={toggleTheme}>
              <Icon name={theme === "dark" ? "sun" : "moon"} />
            </button>
            <Link className="tool-btn cta-head" to="/#contact">
              {t.navCta}
            </Link>
            <button className="tool-btn burger" type="button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>

      <div className={open ? "mobile-menu open" : "mobile-menu"} aria-hidden={!open}>
        <button className="tool-btn mm-close" type="button" aria-label="Close menu" onClick={() => setOpen(false)}>
          <Icon name="close" />
        </button>
        <Link to="/#home" onClick={() => setOpen(false)}>
          {t.navHome}
        </Link>
        <Link to="/#about" onClick={() => setOpen(false)}>
          {t.navAbout}
        </Link>
        <Link to="/#services" onClick={() => setOpen(false)}>
          {t.navServices}
        </Link>
        <Link
          to="/#services"
          className="mm-sub"
          onClick={() => {
            setService("training");
            setOpen(false);
          }}
        >
          {t.navTraining}
        </Link>
        <Link
          to="/#consulting"
          className="mm-sub"
          onClick={() => {
            setService("consulting");
            setOpen(false);
          }}
        >
          {t.navConsulting}
        </Link>
        <Link to="/#programmes" onClick={() => setOpen(false)}>
          {t.navProgrammes}
        </Link>
        <Link to="/#sectors" onClick={() => setOpen(false)}>
          {t.navSectors}
        </Link>
        <Link to="/#methodology" onClick={() => setOpen(false)}>
          {t.navMethod}
        </Link>
        <Link to="/#blog" onClick={() => setOpen(false)}>
          {t.navBlog}
        </Link>
        <Link to="/#contact" onClick={() => setOpen(false)}>
          {t.navContact}
        </Link>
      </div>
    </>
  );
}
