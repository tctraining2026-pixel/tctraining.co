import { useMemo, useState } from "react";
import { useAdmin } from "../context";
import { uid } from "../store";
import { Badge, Btn, Card, Dropzone, Empty, Field, Shell, Stat, inputCls } from "../ui";
import type { MediaItem } from "../types";

const FOLDERS = ["الكل", "الهوية", "الأغلفة", "المدونة", "الإعلانات", "عام"];

function folderOf(m: MediaItem) {
  return m.folder || "عام";
}

function extOf(m: MediaItem) {
  const fromType = m.type.split("/")[1];
  if (fromType) return fromType.toUpperCase();
  const name = m.name.split(".").pop();
  return (name || "IMG").toUpperCase();
}

function sizeLabel(bytes?: number) {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function copyText(text: string) {
  await navigator.clipboard.writeText(text);
}

function downloadSrc(item: MediaItem) {
  const a = document.createElement("a");
  a.href = item.src;
  a.download = item.name || "tanweer-media";
  a.click();
}

export function MediaPage() {
  const { state, patch, pushToast } = useAdmin();
  const [q, setQ] = useState("");
  const [folder, setFolder] = useState("الكل");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [sort, setSort] = useState<"new" | "name" | "fav">("new");
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState<MediaItem | null>(null);
  const [newFolder, setNewFolder] = useState("");

  const folders = useMemo(() => {
    const extra = [...new Set(state.media.map(folderOf))].filter((f) => !FOLDERS.includes(f));
    return [...FOLDERS, ...extra];
  }, [state.media]);

  const list = useMemo(() => {
    let items = state.media.filter((m) => {
      if (folder !== "الكل" && folderOf(m) !== folder) return false;
      if (q.trim() && !`${m.name} ${m.alt ?? ""} ${folderOf(m)}`.includes(q.trim())) return false;
      return true;
    });
    if (sort === "name") items = [...items].sort((a, b) => a.name.localeCompare(b.name, "ar"));
    else if (sort === "fav") items = [...items].sort((a, b) => Number(b.favorite) - Number(a.favorite));
    else items = [...items].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    return items;
  }, [state.media, folder, q, sort]);

  const addFiles = (files: File[], dest = folder === "الكل" ? "عام" : folder) => {
    const images = files.filter((f) => f.type.startsWith("image/"));
    if (!images.length) {
      pushToast({ title: "اختر ملفات صور فقط", type: "warning" });
      return;
    }
    images.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        patch((s) => {
          s.media.unshift({
            id: uid("md"),
            name: file.name,
            src: String(reader.result),
            type: file.type,
            createdAt: new Date().toISOString(),
            folder: dest,
            bytes: file.size,
            alt: file.name.replace(/\.[^.]+$/, ""),
          });
          return s;
        });
      };
      reader.readAsDataURL(file);
    });
    pushToast({ title: `رُفع ${images.length} ملف`, type: "success" });
  };

  const toggle = (id: string) => {
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  };

  const updateOpen = (next: MediaItem) => {
    setOpen(next);
    patch((s) => {
      const i = s.media.findIndex((m) => m.id === next.id);
      if (i >= 0) s.media[i] = next;
      return s;
    });
  };

  return (
    <Shell
      title="مكتبة الوسائط"
      subtitle="رفع، تنظيم، بحث، تحديد جماعي، ونسخ الروابط للاستخدام في المحرر والإعلانات"
      actions={
        <div className="flex flex-wrap gap-2">
          <Btn variant="ghost" onClick={() => setView(view === "grid" ? "list" : "grid")}>
            {view === "grid" ? "عرض قائمة" : "عرض شبكة"}
          </Btn>
          <Btn
            variant="ghost"
            onClick={() => setSelected(selected.length === list.length ? [] : list.map((m) => m.id))}
          >
            {selected.length === list.length && list.length ? "إلغاء التحديد" : "تحديد الظاهر"}
          </Btn>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="الملفات" value={state.media.length} />
        <Stat label="المفضلة" value={state.media.filter((m) => m.favorite).length} />
        <Stat label="المجلدات" value={new Set(state.media.map(folderOf)).size} />
        <Stat label="المحدد" value={selected.length} />
      </div>

      <Dropzone onFiles={addFiles} label="اسحب الصور هنا أو انقر للرفع إلى المجلد الحالي" />

      <Card className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <input className={inputCls + " max-w-xs"} placeholder="بحث بالاسم أو الوصف..." value={q} onChange={(e) => setQ(e.target.value)} />
          <select className={inputCls + " max-w-[140px]"} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
            <option value="new">الأحدث</option>
            <option value="name">الاسم</option>
            <option value="fav">المفضلة أولًا</option>
          </select>
          <div className="flex flex-wrap gap-1">
            {folders.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFolder(f)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                  folder === f ? "bg-navy text-white" : "bg-cream text-navy"
                }`}
              >
                {f}
                {f !== "الكل" ? ` (${state.media.filter((m) => folderOf(m) === f).length})` : ""}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <input className={inputCls + " max-w-[180px]"} placeholder="مجلد جديد" value={newFolder} onChange={(e) => setNewFolder(e.target.value)} />
          <Btn
            variant="ghost"
            onClick={() => {
              if (!newFolder.trim()) return;
              setFolder(newFolder.trim());
              setNewFolder("");
              pushToast({ title: "المجلد جاهز — ارفع إليه الصور", type: "success" });
            }}
          >
            إنشاء مجلد
          </Btn>
        </div>
      </Card>

      {selected.length ? (
        <Card className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-navy">{selected.length} محدد</span>
          <Btn
            variant="ghost"
            onClick={async () => {
              const urls = state.media.filter((m) => selected.includes(m.id)).map((m) => m.src).join("\n");
              await copyText(urls);
              pushToast({ title: "نُسخت الروابط", type: "success" });
            }}
          >
            نسخ الروابط
          </Btn>
          <Btn
            variant="ghost"
            onClick={() => {
              const dest = folder === "الكل" ? "عام" : folder;
              patch((s) => {
                s.media.forEach((m) => {
                  if (selected.includes(m.id)) m.folder = dest;
                });
                return s;
              });
              pushToast({ title: `نُقل إلى ${dest}`, type: "success" });
            }}
          >
            نقل للمجلد الحالي
          </Btn>
          <Btn
            variant="danger"
            onClick={() => {
              patch((s) => {
                s.media = s.media.filter((m) => !selected.includes(m.id));
                return s;
              });
              setSelected([]);
              setOpen(null);
              pushToast({ title: "حُذفت الملفات المحددة", type: "success" });
            }}
          >
            حذف المحدد
          </Btn>
        </Card>
      ) : null}

      {list.length === 0 ? <Empty text="لا ملفات في هذا التصفية" /> : null}

      {view === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((m) => (
            <Card key={m.id} className={`overflow-hidden p-0 ${selected.includes(m.id) ? "ring-2 ring-gold" : ""}`}>
              <button type="button" className="relative block w-full" onClick={() => setOpen(m)}>
                <img src={m.src} alt={m.alt || m.name} className="h-40 w-full object-cover" />
                {m.favorite ? <span className="absolute top-2 start-2 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-navy">مفضل</span> : null}
              </button>
              <div className="flex items-start gap-2 p-3">
                <input type="checkbox" checked={selected.includes(m.id)} onChange={() => toggle(m.id)} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-navy">{m.name}</p>
                  <p className="text-[11px] text-muted">
                    {folderOf(m)} · {extOf(m)} · {sizeLabel(m.bytes)}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <ul className="divide-y divide-navy/8">
            {list.map((m) => (
              <li key={m.id} className="flex items-center gap-3 py-2">
                <input type="checkbox" checked={selected.includes(m.id)} onChange={() => toggle(m.id)} />
                <button type="button" onClick={() => setOpen(m)} className="flex min-w-0 flex-1 items-center gap-3 text-start">
                  <img src={m.src} alt="" className="h-12 w-12 rounded-lg object-cover" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-navy">{m.name}</span>
                    <span className="text-xs text-muted">
                      {folderOf(m)} · {m.alt || "بدون وصف"}
                    </span>
                  </span>
                </button>
                <Badge tone="muted">{extOf(m)}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {open ? (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <button type="button" className="absolute inset-0 bg-navy/60" onClick={() => setOpen(null)} />
          <div className="relative z-10 grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-[1.1fr_0.9fr]">
            <img src={open.src} alt={open.alt || open.name} className="h-64 w-full object-cover md:h-full" />
            <div className="space-y-3 p-5">
              <h2 className="font-bold text-navy">تفاصيل الملف</h2>
              <Field label="الاسم">
                <input className={inputCls} value={open.name} onChange={(e) => updateOpen({ ...open, name: e.target.value })} />
              </Field>
              <Field label="النص البديل (SEO)">
                <input className={inputCls} value={open.alt ?? ""} onChange={(e) => updateOpen({ ...open, alt: e.target.value })} />
              </Field>
              <Field label="المجلد">
                <select className={inputCls} value={folderOf(open)} onChange={(e) => updateOpen({ ...open, folder: e.target.value })}>
                  {folders.filter((f) => f !== "الكل").map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </Field>
              <p className="text-xs text-muted">
                {extOf(open)} · {sizeLabel(open.bytes)} · {new Date(open.createdAt).toLocaleString("ar-SA")}
              </p>
              <div className="flex flex-wrap gap-2">
                <Btn
                  variant="ghost"
                  onClick={async () => {
                    await copyText(open.src);
                    pushToast({ title: "نُسخ الرابط", type: "success" });
                  }}
                >
                  نسخ الرابط
                </Btn>
                <Btn variant="ghost" onClick={() => downloadSrc(open)}>
                  تنزيل
                </Btn>
                <Btn variant="ghost" onClick={() => updateOpen({ ...open, favorite: !open.favorite })}>
                  {open.favorite ? "إزالة من المفضلة" : "إضافة للمفضلة"}
                </Btn>
                <Btn
                  variant="danger"
                  onClick={() => {
                    patch((s) => {
                      s.media = s.media.filter((x) => x.id !== open.id);
                      return s;
                    });
                    setSelected((cur) => cur.filter((id) => id !== open.id));
                    setOpen(null);
                  }}
                >
                  حذف
                </Btn>
                <Btn variant="navy" onClick={() => setOpen(null)}>
                  إغلاق
                </Btn>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </Shell>
  );
}
