import { useEffect, useRef, type FormEvent, type ReactNode } from "react";

export function Shell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy">{title}</h1>
          {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
      {children}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-navy/8 bg-white p-5 shadow-[0_8px_30px_rgba(18,36,60,0.04)] ${className}`}>
      {children}
    </div>
  );
}

export function Btn({
  children,
  onClick,
  type = "button",
  variant = "gold",
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: "gold" | "navy" | "ghost" | "danger";
  disabled?: boolean;
}) {
  const map = {
    gold: "bg-gold text-navy-deep hover:bg-gold-dark hover:text-white",
    navy: "bg-navy text-white hover:bg-navy-soft",
    ghost: "border border-navy/15 bg-white text-navy hover:bg-cream",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-xl px-4 py-2 text-sm font-semibold transition disabled:opacity-50 ${map[variant]}`}
    >
      {children}
    </button>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-navy">{label}</span>
      {children}
    </label>
  );
}

export const inputCls =
  "w-full rounded-xl border border-navy/15 bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-gold focus:ring-2 focus:ring-gold/20";

export function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <Card className="relative overflow-hidden">
      <span className="absolute inset-y-0 start-0 w-1 bg-gold" />
      <p className="text-xs font-medium tracking-wide text-muted">{label}</p>
      <p className="mt-2 text-2xl font-bold text-navy">{value}</p>
      {hint ? <p className="mt-1 text-xs text-gold-dark">{hint}</p> : null}
    </Card>
  );
}

export function Empty({ text }: { text: string }) {
  return <p className="py-10 text-center text-sm text-muted">{text}</p>;
}

export function Editor({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current && document.activeElement !== ref.current) {
      ref.current.innerHTML = value;
    }
  }, [value]);
  const cmd = (c: string) => {
    document.execCommand(c);
    onChange(ref.current?.innerHTML ?? "");
  };
  const insertImage = () => {
    const url = window.prompt("رابط الصورة");
    if (url) {
      document.execCommand("insertImage", false, url);
      onChange(ref.current?.innerHTML ?? "");
    }
  };
  const upload = (e: FormEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      document.execCommand("insertImage", false, String(reader.result));
      onChange(ref.current?.innerHTML ?? "");
    };
    reader.readAsDataURL(file);
  };
  return (
    <div className="overflow-hidden rounded-xl border border-navy/15 bg-white">
      <div className="flex flex-wrap gap-1 border-b border-navy/10 bg-cream/60 p-2">
        {[
          ["bold", "عريض"],
          ["italic", "مائل"],
          ["underline", "تسطير"],
          ["insertUnorderedList", "قائمة"],
        ].map(([c, l]) => (
          <button
            key={c}
            type="button"
            onClick={() => cmd(c)}
            className="rounded-lg px-2 py-1 text-xs font-medium text-navy hover:bg-white"
          >
            {l}
          </button>
        ))}
        <button type="button" onClick={insertImage} className="rounded-lg px-2 py-1 text-xs font-medium text-navy hover:bg-white">
          صورة برابط
        </button>
        <label className="cursor-pointer rounded-lg px-2 py-1 text-xs font-medium text-navy hover:bg-white">
          رفع صورة
          <input type="file" accept="image/*" className="hidden" onChange={upload} />
        </label>
      </div>
      <div
        ref={ref}
        className="min-h-40 px-4 py-3 text-sm leading-7 outline-none"
        contentEditable
        suppressContentEditableWarning
        onInput={() => onChange(ref.current?.innerHTML ?? "")}
      />
    </div>
  );
}

export function Dropzone({
  onFiles,
  label = "اسحب الصور هنا أو انقر للاختيار",
}: {
  onFiles: (files: File[]) => void;
  label?: string;
}) {
  return (
    <label
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        onFiles([...e.dataTransfer.files]);
      }}
      className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gold/50 bg-cream/40 px-6 py-10 text-center transition hover:border-gold hover:bg-cream"
    >
      <span className="text-sm font-medium text-navy">{label}</span>
      <span className="mt-1 text-xs text-muted">PNG, JPG, WEBP — سحب وإفلات</span>
      <input
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => onFiles([...(e.target.files ?? [])])}
      />
    </label>
  );
}

export function Badge({
  children,
  tone = "gold",
}: {
  children: ReactNode;
  tone?: "gold" | "green" | "red" | "muted" | "navy";
}) {
  const map = {
    gold: "bg-gold/15 text-gold-dark",
    green: "bg-emerald-50 text-emerald-700",
    red: "bg-red-50 text-red-700",
    muted: "bg-navy/5 text-muted",
    navy: "bg-navy text-cream",
  };
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[tone]}`}>{children}</span>;
}

export function ToastHost({
  items,
  onClose,
}: {
  items: { id: string; title: string; body?: string; type: string }[];
  onClose: (id: string) => void;
}) {
  const tone: Record<string, string> = {
    success: "border-emerald-200 bg-emerald-50",
    warning: "border-amber-200 bg-amber-50",
    error: "border-red-200 bg-red-50",
    info: "border-navy/10 bg-white",
  };
  return (
    <div className="pointer-events-none fixed bottom-4 start-4 z-[80] flex w-[min(92vw,360px)] flex-col gap-2">
      {items.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto rounded-2xl border p-3 shadow-lg ${tone[t.type] ?? tone.info}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-navy">{t.title}</p>
              {t.body ? <p className="mt-0.5 text-xs text-muted">{t.body}</p> : null}
            </div>
            <button type="button" className="text-muted" onClick={() => onClose(t.id)}>
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
