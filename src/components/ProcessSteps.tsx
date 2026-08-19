import { useRef, useState, type TouchEvent } from "react";
import { Link } from "react-router-dom";
import { useSite } from "../context/SiteContext";
import { SectionHeader } from "./SectionHeader";

export function ProcessSteps({ detailed = false }: { detailed?: boolean }) {
  const { c } = useSite();
  const [active, setActive] = useState(0);
  const touchX = useRef<number | null>(null);
  const current = c.steps[active];
  const phase = c.stepPhases.find((item) => active >= item.from && active < item.to);
  const phaseIndex = c.stepPhases.findIndex((item) => item === phase);

  function move(delta: number) {
    setActive((prev) => (prev + delta + c.steps.length) % c.steps.length);
  }

  function onTouchStart(event: TouchEvent) {
    touchX.current = event.changedTouches[0].clientX;
  }

  function onTouchEnd(event: TouchEvent) {
    if (touchX.current == null) return;
    const delta = event.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(delta) < 40) return;
    move(delta < 0 ? 1 : -1);
  }

  return (
    <div>
      <SectionHeader title={c.stepsTitle} lead={c.stepsLead} />

      <div className="mt-8 flex gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-3 lg:overflow-visible">
        {c.stepPhases.map((item, i) => (
          <button
            key={item.title}
            type="button"
            onClick={() => setActive(item.from)}
            className={`flex shrink-0 items-center gap-2 border px-4 py-2.5 text-sm font-semibold lg:justify-between lg:px-5 lg:py-4 lg:text-base ${
              phaseIndex === i ? "border-gold bg-navy text-cream" : "border-navy/10 bg-paper text-navy"
            }`}
          >
            <span>{item.title}</span>
            <span className={phaseIndex === i ? "text-gold" : "text-gold-dark"}>
              {String(i + 1).padStart(2, "0")}
            </span>
          </button>
        ))}
      </div>

      <div
        className="mt-6 border border-navy/10 bg-paper lg:mt-8"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div className="flex items-center justify-between border-b border-navy/10 px-5 py-4">
          <div>
            <span className="text-2xl font-bold text-navy">{String(active + 1).padStart(2, "0")}</span>
            {phase && <p className="mt-1 text-sm font-semibold text-gold-dark">{phase.title}</p>}
          </div>
          <p className="text-sm text-muted">
            {String(active + 1).padStart(2, "0")} / {String(c.steps.length).padStart(2, "0")}
          </p>
        </div>

        <div className="px-5 py-6 md:px-8 md:py-8">
          <h3 className="text-2xl font-bold leading-9 text-navy md:text-3xl">{current.t}</h3>
          <p className="mt-4 leading-8 text-ink">{detailed ? current.d : current.s}</p>
          {!detailed && (
            <Link to="/methodology" className="mt-6 inline-block text-sm font-semibold text-navy underline">
              {c.stepsMore}
            </Link>
          )}
        </div>

        <div className="grid grid-cols-2 border-t border-navy/10">
          <button
            type="button"
            onClick={() => move(-1)}
            className="flex h-12 items-center justify-center gap-2 text-sm font-semibold text-navy"
            aria-label={c.heroPrev}
          >
            <span>›</span>
            <span>{c.heroPrev}</span>
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            className="flex h-12 items-center justify-center gap-2 border-s border-navy/10 text-sm font-semibold text-navy"
            aria-label={c.heroNext}
          >
            <span>{c.heroNext}</span>
            <span>‹</span>
          </button>
        </div>
      </div>

      <ol className="mt-5 flex flex-wrap justify-center gap-2 lg:mt-8 lg:grid lg:grid-cols-8 lg:gap-3">
        {c.steps.map((step, i) => {
          const selected = i === active;
          return (
            <li key={step.t} className="lg:text-center">
              <button
                type="button"
                onClick={() => setActive(i)}
                className="flex items-center gap-2 lg:w-full lg:flex-col"
                aria-current={selected ? "step" : undefined}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center text-xs font-bold lg:h-10 lg:w-10 lg:text-sm ${
                    selected ? "bg-gold text-navy-deep" : "bg-navy text-gold"
                  }`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={`hidden text-[11px] leading-4 lg:block ${
                    selected ? "font-semibold text-navy" : "text-muted"
                  }`}
                >
                  {step.t}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
