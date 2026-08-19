import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import { Link } from "react-router-dom";
import { useSite } from "../context/SiteContext";

const INTERVAL = 7500;

export function HeroSlider() {
  const { c } = useSite();
  const slides = c.heroSlides;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback(
    (next: number) => {
      setIndex((next + slides.length) % slides.length);
    },
    [slides.length],
  );

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const id = window.setInterval(() => go(index + 1), INTERVAL);
    return () => window.clearInterval(id);
  }, [go, index, paused]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") go(index - 1);
      if (event.key === "ArrowRight") go(index + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index]);

  const slide = slides[index];

  function onTouchStart(event: TouchEvent) {
    touchX.current = event.changedTouches[0].clientX;
  }

  function onTouchEnd(event: TouchEvent) {
    if (touchX.current == null) return;
    const delta = event.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(delta) < 48) return;
    go(delta < 0 ? index + 1 : index - 1);
  }

  return (
    <section
      className="relative isolate min-h-[88vh] overflow-hidden bg-navy-deep text-cream"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {slides.map((item, i) => (
        <div
          key={item.image}
          className={`absolute inset-0 transition-opacity duration-700 ${
            i === index ? "opacity-100" : "opacity-0"
          }`}
        >
          <img
            src={item.image}
            alt=""
            className={`h-full w-full object-cover ${i === index ? "hero-ken" : ""}`}
          />
        </div>
      ))}
      <div className="absolute inset-0 bg-navy-deep/55" />
      <div className="absolute inset-0 hero-shade" />

      <div className="relative mx-auto flex min-h-[88vh] max-w-6xl flex-col justify-end px-4 pb-32 pt-20 md:justify-center md:pb-32 md:pt-28">
        <div key={index} className="hero-copy max-w-2xl">
          <p className="text-xs tracking-[0.28em] text-gold">{slide.kicker}</p>
          <h1 className="mt-3 text-3xl font-bold leading-[1.35] md:mt-4 md:text-5xl">{slide.title}</h1>
          <p className="mt-4 text-sm leading-7 text-cream/85 md:mt-5 md:text-lg md:leading-9">{slide.lead}</p>
          <p className="mt-5 text-sm font-semibold text-gold">{slide.badge}</p>
          <Link
            to={slide.to}
            className="mt-6 inline-block border border-cream/40 px-5 py-2.5 text-sm text-cream md:mt-8 md:px-6 md:py-3"
          >
            {slide.cta}
          </Link>
        </div>
      </div>

      <button
        type="button"
        className="absolute top-[42%] left-3 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-cream/25 bg-navy-deep/60 text-xl text-cream md:flex"
        onClick={() => go(index + 1)}
        aria-label={c.heroNext}
      >
        ‹
      </button>
      <button
        type="button"
        className="absolute top-[42%] right-3 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-cream/25 bg-navy-deep/60 text-xl text-cream md:flex"
        onClick={() => go(index - 1)}
        aria-label={c.heroPrev}
      >
        ›
      </button>

      <div className="absolute inset-x-0 bottom-0 bg-navy-deep/90">
        <div className="md:hidden">
          <div className="h-0.5 bg-cream/15">
            <div
              key={`${index}-${paused}`}
              className={`h-full bg-gold ${paused ? "" : "hero-progress"}`}
            />
          </div>
          <div className="flex items-center justify-between gap-3 px-4 pt-3">
            <p className="min-w-0 truncate text-sm font-semibold text-cream">{slide.kicker}</p>
            <p className="shrink-0 text-xs text-gold">
              {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
            </p>
          </div>
          <div className="mt-3 grid grid-cols-4 border-t border-cream/10">
            {slides.map((item, i) => (
              <button
                key={item.title}
                type="button"
                onClick={() => go(i)}
                className={`flex h-12 flex-col items-center justify-center ${
                  i === index ? "bg-gold text-navy-deep" : "text-cream/70"
                }`}
                aria-label={item.kicker}
              >
                <span className="text-xs font-bold">{String(i + 1).padStart(2, "0")}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mx-auto hidden max-w-6xl grid-cols-4 md:grid">
          {slides.map((item, i) => (
            <button
              key={item.title}
              type="button"
              onClick={() => go(i)}
              className={`relative px-4 py-4 text-start ${
                i === index ? "bg-gold text-navy-deep" : "text-cream/80"
              }`}
            >
              <span className={`block text-[11px] font-bold ${i === index ? "text-navy-deep/70" : "text-gold"}`}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="mt-1 block text-sm">{item.kicker}</span>
              {i === index && !paused && <span className="hero-tab-progress" />}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
