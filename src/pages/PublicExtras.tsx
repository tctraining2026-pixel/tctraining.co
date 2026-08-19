import { useEffect } from "react";
import { Navigate, Outlet, useLocation, useParams, Link, useSearchParams } from "react-router-dom";
import { PageCanvas } from "../admin/cms/BlockRender";
import { hydrateCategory, hydratePost, readingMins } from "../admin/cms/blogModel";
import { hydratePage } from "../admin/cms/model";
import { useAdmin } from "../admin/context";
import { useSite } from "../context/SiteContext";

export function PublicRedirects() {
  const { state } = useAdmin();
  const loc = useLocation();
  const hit = state.redirects.find((r) => r.from === loc.pathname && r.active !== false);
  if (hit) return <Navigate to={hit.to} replace />;
  return <Outlet />;
}

export function NotFoundPage() {
  return (
    <div className="relative overflow-hidden px-6 py-24 text-center">
      <div className="geo-light pointer-events-none absolute inset-0 opacity-20" />
      <p className="text-sm font-bold tracking-[0.3em] text-gold">404</p>
      <h1 className="mt-4 text-4xl font-bold text-navy">الصفحة غير موجودة</h1>
      <p className="mx-auto mt-3 max-w-md text-muted">
        المسار الذي طلبته غير متاح. يمكنك العودة للرئيسية أو تصفح خدمات تنوير.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link to="/" className="rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white">
          الرئيسية
        </Link>
        <Link to="/contact" className="rounded-xl border border-navy/15 px-5 py-2.5 text-sm font-semibold text-navy">
          تواصل معنا
        </Link>
      </div>
    </div>
  );
}

export function BlogIndex() {
  const { state } = useAdmin();
  const { lang } = useSite();
  const [params, setParams] = useSearchParams();
  const catSlug = params.get("cat");
  const blog = state.settings.blog;
  const cats = state.categories.map((c) => hydrateCategory(c));
  const all = state.posts.map((p) => hydratePost(p)).filter((p) => p.published);
  const activeCat = cats.find((c) => c.slug === catSlug);
  const posts = activeCat ? all.filter((p) => p.categoryId === activeCat.id) : all;
  const featured = !activeCat ? posts.find((p) => p.featured) : undefined;
  const rest = posts.filter((p) => p.id !== featured?.id);
  const ad = state.ads.find((a) => a.placement === "blog-top" && a.active);

  return (
    <div>
      <section className="geo-bg relative overflow-hidden text-cream">
        <div className="absolute inset-0 bg-navy/70" />
        <div className="relative mx-auto max-w-6xl px-4 py-16">
          <p className="text-xs tracking-[0.2em] text-gold">{lang === "ar" ? "المدونة" : "Blog"}</p>
          <h1 className="mt-3 text-3xl font-bold md:text-4xl">{lang === "ar" ? blog.titleAr : blog.titleEn}</h1>
          <p className="mt-4 max-w-2xl leading-8 text-cream/80">{lang === "ar" ? blog.leadAr : blog.leadEn}</p>
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-4 py-12">
        {ad ? (
          <a href={ad.url} className="mb-8 block overflow-hidden">
            <img src={ad.image} alt={ad.alt || ad.name} className="h-40 w-full object-cover" />
          </a>
        ) : null}
        <div className="mb-8 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setParams({})}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${!catSlug ? "bg-navy text-white" : "bg-cream text-navy"}`}
          >
            {lang === "ar" ? "الكل" : "All"}
          </button>
          {cats.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setParams({ cat: c.slug })}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${catSlug === c.slug ? "bg-navy text-white" : "bg-cream text-navy"}`}
            >
              {lang === "en" ? c.nameEn : c.name}
            </button>
          ))}
        </div>
        {featured ? (
          <Link to={`/blog/${featured.slug}`} className="mb-8 grid overflow-hidden bg-white shadow-sm md:grid-cols-2">
            <img src={featured.cover} alt={featured.coverAlt || featured.title} className="h-64 w-full object-cover md:h-full" />
            <div className="p-8">
              <p className="text-xs font-bold text-gold">{lang === "ar" ? "مميّز" : "Featured"}</p>
              <h2 className="mt-2 text-2xl font-bold text-navy">{lang === "en" && featured.titleEn ? featured.titleEn : featured.title}</h2>
              <p className="mt-3 leading-7 text-muted">{lang === "en" && featured.excerptEn ? featured.excerptEn : featured.excerpt}</p>
              <p className="mt-4 text-xs text-muted">
                {featured.author} · {readingMins(featured.content)} {lang === "ar" ? "د" : "min"}
              </p>
            </div>
          </Link>
        ) : null}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p) => {
            const c = cats.find((x) => x.id === p.categoryId);
            return (
              <Link key={p.id} to={`/blog/${p.slug}`} className="overflow-hidden bg-white shadow-sm">
                <img src={p.cover} alt={p.coverAlt || p.title} className="h-44 w-full object-cover" />
                <div className="p-5">
                  <p className="text-xs text-gold-dark">{c ? (lang === "en" ? c.nameEn : c.name) : ""}</p>
                  <h2 className="mt-1 font-bold text-navy">{lang === "en" && p.titleEn ? p.titleEn : p.title}</h2>
                  <p className="mt-2 line-clamp-2 text-sm text-muted">{lang === "en" && p.excerptEn ? p.excerptEn : p.excerpt}</p>
                </div>
              </Link>
            );
          })}
        </div>
        {!posts.length ? <p className="py-16 text-center text-sm text-muted">{lang === "ar" ? "لا مقالات في هذا القسم بعد." : "No articles in this section yet."}</p> : null}
      </div>
    </div>
  );
}

export function BlogPost() {
  const { slug } = useParams();
  const { state } = useAdmin();
  const { lang } = useSite();
  const cats = state.categories.map((c) => hydrateCategory(c));
  const all = state.posts.map((p) => hydratePost(p));
  const post = all.find((p) => p.slug === slug && p.published);
  useEffect(() => {
    if (post?.seoTitle) document.title = post.seoTitle;
  }, [post?.seoTitle]);
  if (!post) return <NotFoundPage />;
  const cat = cats.find((c) => c.id === post.categoryId);
  const related = all.filter((p) => p.published && p.id !== post.id && p.categoryId === post.categoryId).slice(0, 3);
  const title = lang === "en" && post.titleEn ? post.titleEn : post.title;
  const excerpt = lang === "en" && post.excerptEn ? post.excerptEn : post.excerpt;
  return (
    <article>
      <section className="geo-bg relative overflow-hidden text-cream">
        <div className="absolute inset-0 bg-navy/70" />
        <div className="relative mx-auto max-w-3xl px-4 py-16">
          <Link to="/blog" className="text-xs text-gold">
            {lang === "ar" ? "← المدونة" : "← Blog"}
          </Link>
          {cat ? <p className="mt-3 text-xs tracking-[0.2em] text-gold">{lang === "en" ? cat.nameEn : cat.name}</p> : null}
          <h1 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">{title}</h1>
          <p className="mt-4 text-sm text-cream/70">
            {post.author} · {new Date(post.publishedAt || post.createdAt).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-GB")} · {readingMins(post.content)}{" "}
            {lang === "ar" ? "د قراءة" : "min read"}
          </p>
        </div>
      </section>
      <div className="mx-auto max-w-3xl px-4 py-12">
        <img src={post.cover} alt={post.coverAlt || title} className="mb-8 w-full object-cover" />
        <p className="text-lg leading-8 text-muted">{excerpt}</p>
        <div className="prose mt-8 max-w-none leading-8 text-ink" dangerouslySetInnerHTML={{ __html: post.content }} />
        {post.tags?.length ? (
          <ul className="mt-10 flex flex-wrap gap-2">
            {post.tags.map((t) => (
              <li key={t} className="rounded-full bg-cream px-3 py-1 text-xs text-navy">
                {t}
              </li>
            ))}
          </ul>
        ) : null}
        {related.length ? (
          <div className="mt-14">
            <h2 className="text-xl font-bold text-navy">{lang === "ar" ? "مقالات ذات صلة" : "Related"}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {related.map((p) => (
                <Link key={p.id} to={`/blog/${p.slug}`} className="bg-cream p-4">
                  <p className="font-semibold text-navy">{lang === "en" && p.titleEn ? p.titleEn : p.title}</p>
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </article>
  );
}

export function CustomPublicPage() {
  const { slug } = useParams();
  const { state } = useAdmin();
  const raw = state.pages.find((p) => p.slug === slug && p.published);
  const page = raw ? hydratePage(raw) : null;
  useEffect(() => {
    if (page?.seoTitle) document.title = page.seoTitle;
  }, [page?.seoTitle]);
  if (!page) return <NotFoundPage />;
  return <PageCanvas blocks={page.blocks} theme={page.theme} />;
}
