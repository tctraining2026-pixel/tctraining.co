import type { Category, Post } from "../types";

export function slugify(value: string) {
  const s = value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w\u0600-\u06FF-]/g, "")
    .replace(/-+/g, "-");
  return s || "post";
}

export function readingMins(html: string) {
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return Math.max(1, Math.round(text.length / 500));
}

export function hydrateCategory(c: Partial<Category> & Pick<Category, "id" | "name" | "slug">): Category {
  return {
    id: c.id,
    name: c.name,
    nameEn: c.nameEn || c.name,
    slug: c.slug,
    desc: c.desc,
  };
}

export function hydratePost(p: Partial<Post> & Pick<Post, "id" | "title" | "slug">): Post {
  return {
    id: p.id,
    title: p.title,
    titleEn: p.titleEn,
    slug: p.slug || slugify(p.title),
    categoryId: p.categoryId ?? "",
    excerpt: p.excerpt ?? "",
    excerptEn: p.excerptEn,
    content: p.content ?? "<p></p>",
    cover: p.cover || "/brand/hero-1.png",
    coverAlt: p.coverAlt || p.title,
    published: Boolean(p.published),
    featured: Boolean(p.featured),
    seoTitle: p.seoTitle ?? "",
    seoDesc: p.seoDesc ?? "",
    createdAt: p.createdAt ?? new Date().toISOString(),
    updatedAt: p.updatedAt ?? p.createdAt ?? new Date().toISOString(),
    publishedAt: p.publishedAt ?? (p.published ? p.createdAt : undefined),
    author: p.author ?? "تنوير",
    tags: p.tags ?? [],
  };
}

export function uniqueSlug(slug: string, posts: Post[], id: string) {
  let next = slugify(slug);
  let n = 2;
  while (posts.some((p) => p.slug === next && p.id !== id)) {
    next = `${slugify(slug)}-${n}`;
    n += 1;
  }
  return next;
}

export function emptyPost(categoryId: string, author: string): Post {
  const at = new Date().toISOString();
  return {
    id: `a-${Math.random().toString(36).slice(2, 9)}`,
    title: "",
    slug: "",
    categoryId,
    excerpt: "",
    content: "<p></p>",
    cover: "/brand/hero-1.png",
    published: false,
    featured: false,
    seoTitle: "",
    seoDesc: "",
    createdAt: at,
    updatedAt: at,
    author,
    tags: [],
  };
}
