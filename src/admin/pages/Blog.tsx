import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { emptyPost, hydrateCategory, hydratePost, readingMins, slugify, uniqueSlug } from "../cms/blogModel";
import { useAdmin } from "../context";
import type { Category, Post } from "../types";
import { Badge, Btn, Card, Dropzone, Editor, Field, Shell, Stat, inputCls } from "../ui";

export function BlogAdmin() {
  const { state, session, patch, pushToast } = useAdmin();
  const [params, setParams] = useSearchParams();
  const editId = params.get("edit");
  const [tab, setTab] = useState<"write" | "card" | "seo">("write");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [status, setStatus] = useState<"all" | "live" | "draft">("all");
  const [catDraft, setCatDraft] = useState({ name: "", nameEn: "", slug: "", desc: "" });

  const posts = state.posts.map((p) => hydratePost(p));
  const categories = state.categories.map((c) => hydrateCategory(c));
  const current = posts.find((p) => p.id === editId) ?? null;
  const blog = state.settings.blog;

  const list = useMemo(() => {
    return posts
      .filter((p) => {
        if (cat !== "all" && p.categoryId !== cat) return false;
        if (status === "live" && !p.published) return false;
        if (status === "draft" && p.published) return false;
        if (q.trim() && !`${p.title} ${p.excerpt} ${p.slug} ${(p.tags ?? []).join(" ")}`.includes(q.trim())) return false;
        return true;
      })
      .sort((a, b) => +new Date(b.updatedAt || b.createdAt) - +new Date(a.updatedAt || a.createdAt));
  }, [posts, q, cat, status]);

  const setPost = (next: Post) =>
    patch((s) => {
      const row = {
        ...next,
        slug: uniqueSlug(next.slug || next.title, s.posts, next.id),
        seoTitle: next.seoTitle || (next.title ? `${next.title} | مدونة تنوير` : ""),
        seoDesc: next.seoDesc || next.excerpt.slice(0, 155),
        updatedAt: new Date().toISOString(),
      };
      const i = s.posts.findIndex((p) => p.id === row.id);
      if (i >= 0) s.posts[i] = row;
      else s.posts.unshift(row);
      return s;
    });

  const open = (id: string) => setParams({ edit: id });

  if (current) {
    const mins = readingMins(current.content);
    return (
      <Shell
        title={current.title || "مقال جديد"}
        subtitle={`/blog/${current.slug || "…"} · ${mins} د قراءة · ${current.published ? "منشور" : "مسودة"}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Btn variant="ghost" onClick={() => setParams({})}>
              رجوع
            </Btn>
            {current.published && current.slug ? (
              <Link to={`/blog/${current.slug}`} className="rounded-xl border border-navy/15 bg-white px-4 py-2 text-sm font-semibold text-navy">
                عرض
              </Link>
            ) : null}
            <Btn
              onClick={() => {
                if (!current.title.trim()) {
                  pushToast({ title: "أدخل عنوان المقال", type: "warning" });
                  return;
                }
                setPost(current);
                pushToast({ title: "حُفظ المقال", type: "success" });
              }}
            >
              حفظ
            </Btn>
          </div>
        }
      >
        <Card className="flex flex-wrap gap-2">
          {(
            [
              ["write", "التحرير"],
              ["card", "البطاقة والغلاف"],
              ["seo", "السيو"],
            ] as const
          ).map(([k, l]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${tab === k ? "bg-navy text-white" : "bg-cream text-navy"}`}
            >
              {l}
            </button>
          ))}
          <label className="ms-auto flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={current.published}
              onChange={(e) =>
                setPost({
                  ...current,
                  published: e.target.checked,
                  publishedAt: e.target.checked ? current.publishedAt || new Date().toISOString() : current.publishedAt,
                })
              }
            />
            نشر
          </label>
        </Card>

        {tab === "write" ? (
          <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
            <Card className="space-y-4">
              <Field label="العنوان">
                <input
                  className={inputCls + " text-lg font-bold"}
                  value={current.title}
                  onChange={(e) =>
                    setPost({
                      ...current,
                      title: e.target.value,
                      slug: current.slug && current.slug !== slugify(current.title) ? current.slug : slugify(e.target.value),
                    })
                  }
                />
              </Field>
              <Editor value={current.content} onChange={(content) => setPost({ ...current, content })} />
            </Card>
            <Card className="h-fit space-y-4">
              <Field label="القسم">
                <select className={inputCls} value={current.categoryId} onChange={(e) => setPost({ ...current, categoryId: e.target.value })}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="المسار">
                <input className={inputCls} value={current.slug} onChange={(e) => setPost({ ...current, slug: slugify(e.target.value) })} />
              </Field>
              <Field label="الكاتب">
                <input className={inputCls} value={current.author ?? ""} onChange={(e) => setPost({ ...current, author: e.target.value })} />
              </Field>
              <Field label="الوسوم (فاصلة)">
                <input
                  className={inputCls}
                  value={(current.tags ?? []).join("، ")}
                  onChange={(e) =>
                    setPost({
                      ...current,
                      tags: e.target.value.split(/[,،]/).map((t) => t.trim()).filter(Boolean),
                    })
                  }
                />
              </Field>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={Boolean(current.featured)} onChange={(e) => setPost({ ...current, featured: e.target.checked })} />
                مقال مميّز في رأس المدونة
              </label>
              <p className="text-xs text-muted">وقت القراءة التقديري: {mins} دقيقة</p>
            </Card>
          </div>
        ) : null}

        {tab === "card" ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="space-y-4">
              <Field label="المقتطف">
                <textarea className={inputCls + " min-h-24"} value={current.excerpt} onChange={(e) => setPost({ ...current, excerpt: e.target.value })} />
              </Field>
              <Field label="العنوان الإنجليزي (اختياري)">
                <input className={inputCls} value={current.titleEn ?? ""} onChange={(e) => setPost({ ...current, titleEn: e.target.value })} />
              </Field>
              <Field label="المقتطف الإنجليزي">
                <textarea className={inputCls + " min-h-20"} value={current.excerptEn ?? ""} onChange={(e) => setPost({ ...current, excerptEn: e.target.value })} />
              </Field>
              <Field label="مسار الغلاف">
                <input className={inputCls} value={current.cover} onChange={(e) => setPost({ ...current, cover: e.target.value })} />
              </Field>
              <Field label="النص البديل للغلاف">
                <input className={inputCls} value={current.coverAlt ?? ""} onChange={(e) => setPost({ ...current, coverAlt: e.target.value })} />
              </Field>
              <Dropzone
                label="أو ارفع صورة غلاف"
                onFiles={(files) => {
                  const f = files[0];
                  if (!f) return;
                  const r = new FileReader();
                  r.onload = () => setPost({ ...current, cover: String(r.result) });
                  r.readAsDataURL(f);
                }}
              />
            </Card>
            <Card>
              <p className="mb-3 text-sm font-semibold text-navy">معاينة البطاقة</p>
              <img src={current.cover} alt="" className="h-44 w-full rounded-xl object-cover" />
              <p className="mt-3 text-xs text-gold-dark">{categories.find((c) => c.id === current.categoryId)?.name}</p>
              <h3 className="mt-1 font-bold text-navy">{current.title || "بدون عنوان"}</h3>
              <p className="mt-2 text-sm text-muted">{current.excerpt || "المقتطف يظهر هنا."}</p>
            </Card>
          </div>
        ) : null}

        {tab === "seo" ? (
          <Card className="space-y-4">
            <Field label="عنوان السيو">
              <input className={inputCls} value={current.seoTitle} onChange={(e) => setPost({ ...current, seoTitle: e.target.value })} />
            </Field>
            <Field label="وصف السيو">
              <textarea className={inputCls + " min-h-20"} value={current.seoDesc} onChange={(e) => setPost({ ...current, seoDesc: e.target.value })} />
            </Field>
            <p className="text-xs text-muted">
              العنوان {(current.seoTitle || current.title).length} حرفًا · الوصف {(current.seoDesc || current.excerpt).length} حرفًا
            </p>
          </Card>
        ) : null}
      </Shell>
    );
  }

  return (
    <Shell
      title="المدونة"
      subtitle="مقالات، أقسام، تمييز، وسيو — ما يُنشر يظهر فورًا على /blog"
      actions={
        <Btn
          onClick={() => {
            const post = emptyPost(categories[0]?.id ?? "", session?.name || "تنوير");
            setPost(post);
            open(post.id);
          }}
        >
          مقال جديد
        </Btn>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="المقالات" value={posts.length} hint={`${posts.filter((p) => p.published).length} منشور`} />
        <Stat label="مسودات" value={posts.filter((p) => !p.published).length} />
        <Stat label="مميّز" value={posts.filter((p) => p.featured && p.published).length} />
        <Stat label="الأقسام" value={categories.length} />
      </div>

      <Card className="grid gap-3 lg:grid-cols-4">
        <input className={inputCls} placeholder="بحث في العنوان أو الوسم..." value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={inputCls} value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">كل الأقسام</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
          <option value="all">كل الحالات</option>
          <option value="live">منشور</option>
          <option value="draft">مسودة</option>
        </select>
        <p className="self-center text-xs text-muted">{list.length} نتيجة</p>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((p) => {
          const c = categories.find((x) => x.id === p.categoryId);
          return (
            <Card key={p.id} className="flex flex-col">
              <img src={p.cover} alt="" className="mb-3 h-40 w-full rounded-xl object-cover" />
              <div className="mb-2 flex flex-wrap gap-2">
                <Badge tone={p.published ? "green" : "muted"}>{p.published ? "منشور" : "مسودة"}</Badge>
                {p.featured ? <Badge tone="gold">مميّز</Badge> : null}
                {c ? <Badge tone="navy">{c.name}</Badge> : null}
              </div>
              <h3 className="font-bold text-navy">{p.title}</h3>
              <p className="mt-1 line-clamp-2 flex-1 text-sm text-muted">{p.excerpt}</p>
              <p className="mt-2 text-xs text-muted">
                {p.author} · {readingMins(p.content)} د · /blog/{p.slug}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Btn variant="ghost" onClick={() => open(p.id)}>
                  تحرير
                </Btn>
                {p.published ? (
                  <Link to={`/blog/${p.slug}`} className="rounded-xl border border-navy/15 px-3 py-2 text-xs font-semibold text-navy">
                    عرض
                  </Link>
                ) : null}
                <Btn
                  variant="ghost"
                  onClick={() => {
                    const copy = hydratePost({
                      ...p,
                      id: `a-${Math.random().toString(36).slice(2, 9)}`,
                      title: `${p.title} (نسخة)`,
                      slug: `${p.slug}-copy`,
                      published: false,
                      featured: false,
                    });
                    setPost(copy);
                    pushToast({ title: "نُسخ المقال", type: "success" });
                  }}
                >
                  نسخ
                </Btn>
                <Btn
                  variant="danger"
                  onClick={() =>
                    patch((s) => {
                      s.posts = s.posts.filter((x) => x.id !== p.id);
                      return s;
                    })
                  }
                >
                  حذف
                </Btn>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="font-bold text-navy">الأقسام</h2>
          <ul className="space-y-2">
            {categories.map((c) => (
              <li key={c.id} className="flex items-center justify-between rounded-xl bg-cream px-3 py-2 text-sm">
                <span>
                  <span className="font-semibold text-navy">{c.name}</span>
                  <span className="text-muted"> · {c.nameEn} · {posts.filter((p) => p.categoryId === c.id).length} مقال</span>
                </span>
                <button
                  type="button"
                  className="text-xs text-red-700"
                  onClick={() => {
                    if (posts.some((p) => p.categoryId === c.id)) {
                      pushToast({ title: "انقل مقالات القسم أولًا", type: "warning" });
                      return;
                    }
                    patch((s) => {
                      s.categories = s.categories.filter((x) => x.id !== c.id);
                      return s;
                    });
                  }}
                >
                  حذف
                </button>
              </li>
            ))}
          </ul>
          <div className="grid gap-2 sm:grid-cols-2">
            <input className={inputCls} placeholder="اسم عربي" value={catDraft.name} onChange={(e) => setCatDraft({ ...catDraft, name: e.target.value, slug: catDraft.slug || slugify(e.target.value) })} />
            <input className={inputCls} placeholder="English" value={catDraft.nameEn} onChange={(e) => setCatDraft({ ...catDraft, nameEn: e.target.value })} />
            <input className={inputCls} placeholder="المسار" value={catDraft.slug} onChange={(e) => setCatDraft({ ...catDraft, slug: slugify(e.target.value) })} />
            <input className={inputCls} placeholder="وصف مختصر" value={catDraft.desc} onChange={(e) => setCatDraft({ ...catDraft, desc: e.target.value })} />
          </div>
          <Btn
            variant="ghost"
            onClick={() => {
              if (!catDraft.name.trim()) return;
              const row: Category = {
                id: `c-${Math.random().toString(36).slice(2, 9)}`,
                name: catDraft.name,
                nameEn: catDraft.nameEn || catDraft.name,
                slug: slugify(catDraft.slug || catDraft.name),
                desc: catDraft.desc,
              };
              patch((s) => {
                s.categories.push(row);
                return s;
              });
              setCatDraft({ name: "", nameEn: "", slug: "", desc: "" });
            }}
          >
            إضافة قسم
          </Btn>
        </Card>
        <Card className="space-y-3">
          <h2 className="font-bold text-navy">رأس صفحة المدونة</h2>
          <Field label="العنوان عربي">
            <input
              className={inputCls}
              value={blog.titleAr}
              onChange={(e) =>
                patch((s) => {
                  s.settings.blog.titleAr = e.target.value;
                  return s;
                })
              }
            />
          </Field>
          <Field label="Title">
            <input
              className={inputCls}
              value={blog.titleEn}
              onChange={(e) =>
                patch((s) => {
                  s.settings.blog.titleEn = e.target.value;
                  return s;
                })
              }
            />
          </Field>
          <Field label="المقدمة عربي">
            <textarea
              className={inputCls + " min-h-16"}
              value={blog.leadAr}
              onChange={(e) =>
                patch((s) => {
                  s.settings.blog.leadAr = e.target.value;
                  return s;
                })
              }
            />
          </Field>
          <Field label="Lead">
            <textarea
              className={inputCls + " min-h-16"}
              value={blog.leadEn}
              onChange={(e) =>
                patch((s) => {
                  s.settings.blog.leadEn = e.target.value;
                  return s;
                })
              }
            />
          </Field>
          <Link to="/blog" className="inline-block text-sm font-semibold text-navy underline">
            فتح المدونة العامة
          </Link>
        </Card>
      </div>
    </Shell>
  );
}
