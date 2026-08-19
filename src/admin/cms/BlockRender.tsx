import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { BlockData, PageBlock, PageTheme } from "../types";
import { padClass, widthClass } from "./model";

type Props = {
  block: PageBlock;
  theme: PageTheme;
  editable?: boolean;
  onPatch?: (data: Partial<BlockData>) => void;
};

function Editable({
  tag: Tag = "p",
  field,
  value,
  className,
  editable,
  onPatch,
}: {
  tag?: "p" | "h1" | "h2" | "h3" | "span";
  field: keyof BlockData;
  value?: string;
  className?: string;
  editable?: boolean;
  onPatch?: (data: Partial<BlockData>) => void;
}) {
  if (!editable || !onPatch) {
    return <Tag className={className}>{value}</Tag>;
  }
  return (
    <Tag
      className={`${className ?? ""} outline-none ring-gold/0 focus:ring-2 focus:ring-gold/40`}
      contentEditable
      suppressContentEditableWarning
      onBlur={(e) => onPatch({ [field]: e.currentTarget.textContent ?? "" })}
    >
      {value}
    </Tag>
  );
}

function wrap(theme: PageTheme, extra: string, children: ReactNode) {
  return <div className={`${widthClass(theme.width)} mx-auto px-4 ${padClass(theme.density)} ${extra}`}>{children}</div>;
}

export function BlockRender({ block, theme, editable, onPatch }: Props) {
  if (block.hidden && !editable) return null;
  const d = block.data;
  const patch = onPatch ?? (() => undefined);
  const fade = block.hidden ? "opacity-40" : "";

  if (block.type === "hero") {
    const navy = theme.hero !== "cream";
    return (
      <section className={`relative overflow-hidden ${navy ? "geo-bg text-cream" : "bg-cream text-navy"} ${fade}`}>
        {navy ? <div className="absolute inset-0 bg-navy/70" /> : null}
        {d.src && theme.hero === "split" ? (
          <img src={d.src} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        ) : null}
        <div className={`relative ${widthClass(theme.width)} mx-auto px-4 ${padClass(theme.density)}`}>
          {d.kicker ? (
            <Editable tag="p" field="kicker" value={d.kicker} editable={editable} onPatch={patch} className="text-xs tracking-[0.2em] text-gold" />
          ) : null}
          <Editable tag="h1" field="title" value={d.title} editable={editable} onPatch={patch} className="mt-3 max-w-3xl text-3xl font-bold leading-tight md:text-5xl" />
          <Editable tag="p" field="lead" value={d.lead} editable={editable} onPatch={patch} className={`mt-4 max-w-2xl leading-8 ${navy ? "text-cream/80" : "text-muted"}`} />
          {d.cta ? (
            <Link to={d.href || "/contact"} className="mt-8 inline-block bg-gold px-5 py-3 text-sm font-semibold text-navy-deep">
              {d.cta}
            </Link>
          ) : null}
        </div>
      </section>
    );
  }

  if (block.type === "rich") {
    return wrap(
      theme,
      fade,
      editable ? (
        <div
          className="prose max-w-none text-ink leading-8 outline-none focus:ring-2 focus:ring-gold/30"
          contentEditable
          suppressContentEditableWarning
          dangerouslySetInnerHTML={{ __html: d.html || "<p></p>" }}
          onBlur={(e) => patch({ html: e.currentTarget.innerHTML })}
        />
      ) : (
        <div className="prose max-w-none leading-8 text-ink" dangerouslySetInnerHTML={{ __html: d.html || "" }} />
      ),
    );
  }

  if (block.type === "quote") {
    return (
      <section className={`bg-navy text-cream ${fade}`}>
        {wrap(
          theme,
          "",
          <blockquote>
            <Editable tag="h2" field="title" value={d.title} editable={editable} onPatch={patch} className="max-w-3xl text-2xl font-bold leading-10 md:text-3xl" />
            <Editable tag="p" field="by" value={d.by} editable={editable} onPatch={patch} className="mt-4 text-sm text-gold" />
          </blockquote>,
        )}
      </section>
    );
  }

  if (block.type === "stats") {
    return wrap(
      theme,
      `grid gap-4 sm:grid-cols-3 ${fade}`,
      (d.items ?? []).map((it) => (
        <div key={it.t + it.d} className="border border-navy/10 bg-paper p-6">
          <p className="text-3xl font-bold text-gold-dark">{it.t}</p>
          <p className="mt-2 text-sm text-muted">{it.d}</p>
        </div>
      )),
    );
  }

  if (block.type === "cards") {
    return wrap(
      theme,
      fade,
      <div>
        {d.title ? <Editable tag="h2" field="title" value={d.title} editable={editable} onPatch={patch} className="mb-8 text-3xl font-bold text-navy" /> : null}
        <div className="grid gap-4 md:grid-cols-3">
          {(d.items ?? []).map((it) => (
            <article key={it.t} className="border border-navy/10 bg-paper p-6">
              <h3 className="text-xl font-bold text-navy">{it.t}</h3>
              <p className="mt-3 text-sm leading-7 text-muted">{it.d}</p>
            </article>
          ))}
        </div>
      </div>,
    );
  }

  if (block.type === "cta") {
    return (
      <section className={`bg-navy text-cream ${fade}`}>
        {wrap(
          theme,
          "",
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <Editable tag="h2" field="title" value={d.title} editable={editable} onPatch={patch} className="text-3xl font-bold" />
              <Editable tag="p" field="lead" value={d.lead} editable={editable} onPatch={patch} className="mt-2 text-cream/75" />
            </div>
            {d.cta ? (
              <Link to={d.href || "/contact"} className="bg-gold px-5 py-3 text-sm font-semibold text-navy-deep">
                {d.cta}
              </Link>
            ) : null}
          </div>,
        )}
      </section>
    );
  }

  if (block.type === "image") {
    return wrap(
      theme,
      fade,
      <figure>
        {d.src ? <img src={d.src} alt={d.alt || ""} className="w-full object-cover" /> : null}
        {d.caption ? <figcaption className="mt-2 text-sm text-muted">{d.caption}</figcaption> : null}
      </figure>,
    );
  }

  if (block.type === "gallery") {
    return wrap(
      theme,
      `grid gap-3 sm:grid-cols-3 ${fade}`,
      (d.images ?? []).map((src) => <img key={src} src={src} alt="" className="h-48 w-full object-cover" />),
    );
  }

  if (block.type === "faq") {
    return wrap(
      theme,
      fade,
      <div>
        {d.title ? <Editable tag="h2" field="title" value={d.title} editable={editable} onPatch={patch} className="mb-6 text-3xl font-bold text-navy" /> : null}
        <div className="space-y-3">
          {(d.items ?? []).map((it) => (
            <details key={it.t} className="border border-navy/10 bg-paper px-5 py-4">
              <summary className="cursor-pointer font-semibold text-navy">{it.t}</summary>
              <p className="mt-2 text-sm leading-7 text-muted">{it.d}</p>
            </details>
          ))}
        </div>
      </div>,
    );
  }

  if (block.type === "steps") {
    return wrap(
      theme,
      fade,
      <div>
        {d.title ? <Editable tag="h2" field="title" value={d.title} editable={editable} onPatch={patch} className="mb-8 text-3xl font-bold text-navy" /> : null}
        <ol className="grid gap-4 md:grid-cols-4">
          {(d.items ?? []).map((it, i) => (
            <li key={it.t} className="border border-navy/10 bg-paper p-5">
              <span className="text-sm font-bold text-gold-dark">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 font-bold text-navy">{it.t}</h3>
              <p className="mt-2 text-sm text-muted">{it.d}</p>
            </li>
          ))}
        </ol>
      </div>,
    );
  }

  if (block.type === "list") {
    return wrap(
      theme,
      fade,
      <div>
        {d.title ? <Editable tag="h2" field="title" value={d.title} editable={editable} onPatch={patch} className="mb-6 text-3xl font-bold text-navy" /> : null}
        <ul className="space-y-2 text-ink">
          {(d.items ?? []).map((it) => (
            <li key={it.t} className="border-b border-navy/10 py-2">
              — {it.t}
              {it.d ? <span className="text-muted"> · {it.d}</span> : null}
            </li>
          ))}
        </ul>
      </div>,
    );
  }

  if (block.type === "split") {
    return wrap(
      theme,
      `grid items-center gap-8 md:grid-cols-2 ${d.flip ? "md:[&>img]:order-first" : ""} ${fade}`,
      <>
        <div>
          <Editable tag="h2" field="title" value={d.title} editable={editable} onPatch={patch} className="text-3xl font-bold text-navy" />
          <Editable tag="p" field="body" value={d.body} editable={editable} onPatch={patch} className="mt-4 leading-8 text-muted" />
        </div>
        {d.src ? <img src={d.src} alt="" className="w-full object-cover" /> : <div className="min-h-52 bg-cream" />}
      </>,
    );
  }

  if (block.type === "video") {
    const href = d.href || "";
    const embed = href.includes("youtube.com") || href.includes("youtu.be") || href.includes("vimeo.com");
    return wrap(
      theme,
      fade,
      <div>
        {d.title ? <Editable tag="h2" field="title" value={d.title} editable={editable} onPatch={patch} className="mb-6 text-3xl font-bold text-navy" /> : null}
        {embed ? (
          <iframe title={d.title || "video"} src={href} className="aspect-video w-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
        ) : href ? (
          <a href={href} className="font-semibold text-navy underline" target="_blank" rel="noreferrer">
            {href}
          </a>
        ) : (
          <div className="flex aspect-video items-center justify-center bg-cream text-sm text-muted">أضف رابط الفيديو من المفتش</div>
        )}
      </div>,
    );
  }

  if (block.type === "divider") {
    return (
      <div className={`mx-auto ${widthClass(theme.width)} px-4 ${d.style === "space" ? "h-10" : "py-6"} ${fade}`}>
        {d.style === "space" ? null : <div className="gold-rule" />}
      </div>
    );
  }

  if (block.type === "contact") {
    return wrap(
      theme,
      `bg-cream p-8 ${fade}`,
      <div>
        <Editable tag="h2" field="title" value={d.title} editable={editable} onPatch={patch} className="text-2xl font-bold text-navy" />
        <Editable tag="p" field="lead" value={d.lead} editable={editable} onPatch={patch} className="mt-2 text-muted" />
        <Link to="/contact" className="mt-6 inline-block bg-navy px-5 py-3 text-sm font-semibold text-cream">
          نموذج التواصل
        </Link>
      </div>,
    );
  }

  return null;
}

export function PageCanvas({
  blocks,
  theme,
  editable,
  onPatchBlock,
}: {
  blocks: PageBlock[];
  theme: PageTheme;
  editable?: boolean;
  onPatchBlock?: (id: string, data: Partial<BlockData>) => void;
}) {
  return (
    <div>
      {blocks.map((b) => (
        <BlockRender key={b.id} block={b} theme={theme} editable={editable} onPatch={onPatchBlock ? (data) => onPatchBlock(b.id, data) : undefined} />
      ))}
    </div>
  );
}
