import type { BlockData, BlockType, CmsPage, PageBlock, PageTheme, TextPair } from "../types";

export function bid() {
  return `b-${Math.random().toString(36).slice(2, 9)}`;
}

export const defaultTheme = (): PageTheme => ({
  width: "normal",
  hero: "navy",
  density: "normal",
});

export function block(type: BlockType, data: BlockData = {}): PageBlock {
  return { id: bid(), type, data };
}

export function cloneBlocks(blocks: PageBlock[]): PageBlock[] {
  return blocks.map((b) => ({
    ...b,
    id: bid(),
    data: structuredClone(b.data),
  }));
}

export function pairs(rows: [string, string][]): TextPair[] {
  return rows.map(([t, d]) => ({ t, d }));
}

export function widthClass(width: PageTheme["width"]) {
  return width === "narrow" ? "max-w-3xl" : width === "wide" ? "max-w-7xl" : "max-w-6xl";
}

export function padClass(density: PageTheme["density"]) {
  return density === "compact" ? "py-10" : density === "relaxed" ? "py-24" : "py-16";
}

export function hydratePage(p: Partial<CmsPage> & Pick<CmsPage, "id" | "title" | "slug">): CmsPage {
  const theme = { ...defaultTheme(), ...p.theme };
  const blocks =
    p.blocks?.length
      ? p.blocks.map((b) => ({
          ...b,
          data: b.data ?? {},
        }))
      : [
          block("hero", { kicker: "تنوير", title: p.title, lead: p.excerpt || p.seoDesc || "" }),
          block("rich", { html: p.content || "<p></p>" }),
        ];
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    template: p.template ?? "blank",
    content: p.content ?? "",
    seoTitle: p.seoTitle ?? "",
    seoDesc: p.seoDesc ?? "",
    published: p.published ?? false,
    updatedAt: p.updatedAt ?? new Date().toISOString(),
    blocks,
    theme,
    cover: p.cover,
    excerpt: p.excerpt,
    featured: p.featured,
  };
}

export const BLOCK_META: Record<BlockType, { name: string; hint: string }> = {
  hero: { name: "بطل الصفحة", hint: "عنوان كبير ومقدمة" },
  rich: { name: "نص حر", hint: "فقرة أو مقال" },
  quote: { name: "اقتباس", hint: "عبارة مميزة" },
  stats: { name: "أرقام", hint: "مؤشرات سريعة" },
  cards: { name: "بطاقات", hint: "مزايا أو قيم" },
  cta: { name: "دعوة إجراء", hint: "زر ونص ختامي" },
  image: { name: "صورة", hint: "صورة واحدة وتعليق" },
  gallery: { name: "معرض", hint: "عدة صور" },
  faq: { name: "أسئلة", hint: "سؤال وجواب" },
  steps: { name: "خطوات", hint: "مسار أو منهجية" },
  list: { name: "قائمة", hint: "نقاط تحت عنوان" },
  split: { name: "قسم منقسم", hint: "نص وصورة" },
  video: { name: "فيديو", hint: "رابط يوتيوب أو فيميو" },
  divider: { name: "فاصل", hint: "مسافة أو خط" },
  contact: { name: "تواصل مختصر", hint: "دعوة للتواصل" },
};

export function emptyBlock(type: BlockType): PageBlock {
  const data: BlockData =
    type === "hero"
      ? { kicker: "تنوير", title: "عنوان القسم", lead: "مقدمة قصيرة تظهر تحت العنوان.", cta: "تواصل معنا", href: "/contact" }
      : type === "rich"
        ? { html: "<p>اكتب المحتوى هنا.</p>" }
        : type === "quote"
          ? { title: "رؤية تطويرية لمستقبل أفضل", by: "تنوير" }
          : type === "stats"
            ? { items: pairs([["8", "خطوات منهجية"], ["2", "مكتبان"], ["+", "أثر قابل للقياس"]]) }
            : type === "cards"
              ? { title: "محاور العمل", items: pairs([["تدريب", "برامج مصمّمة حسب الجهة"], ["استشارات", "تشخيص ثم حلول"], ["قياس", "أثر لا نشاط"]]) }
              : type === "cta"
                ? { title: "جاهزون للبناء معكم", lead: "اطلب برنامجًا أو استشارة عبر مكاتب تنوير.", cta: "تواصل معنا", href: "/contact" }
                : type === "image"
                  ? { src: "/brand/hero-1.png", alt: "تنوير", caption: "" }
                  : type === "gallery"
                    ? { images: ["/brand/hero-1.png", "/brand/hero-2.png", "/brand/hero-3.png"] }
                    : type === "faq"
                      ? { title: "أسئلة شائعة", items: pairs([["كم مدة البرنامج؟", "تُحدَّد بعد التشخيص."], ["هل تعملون خارج الرياض؟", "نعم، حسب احتياج الجهة."]]) }
                      : type === "steps"
                        ? { title: "مسار العمل", items: pairs([["تشخيص", "نقرأ الواقع"], ["تصميم", "نبني الحل"], ["تنفيذ", "نقدّم بانضباط"], ["أثر", "نقيس النتيجة"]]) }
                        : type === "list"
                          ? { title: "أبرز المخرجات", items: pairs([["خطة تنفيذ", ""], ["حقيبة مخصصة", ""], ["تقرير أثر", ""]]) }
                          : type === "split"
                            ? { title: "شريك تنمية القدرات", body: "نصمّم التأهيل والاستشارات الذكية ثم نقيس أثرها على أداء الجهة.", src: "/brand/hero-2.png", flip: false }
                            : type === "video"
                              ? { href: "", title: "شاهد المنهجية" }
                              : type === "contact"
                                ? { title: "تواصل مع تنوير", lead: "الرياض والقاهرة — نبدأ من احتياجكم." }
                                : { style: "line" };
  return block(type, data);
}

export function pageFromTemplate(
  templateId: string,
  name: string,
  blocks: PageBlock[],
  theme: PageTheme,
  slug: string,
): CmsPage {
  return {
    id: `p-${Math.random().toString(36).slice(2, 9)}`,
    title: name,
    slug,
    template: templateId,
    content: "",
    seoTitle: name,
    seoDesc: "",
    published: false,
    updatedAt: new Date().toISOString(),
    blocks: cloneBlocks(blocks),
    theme: { ...theme },
  };
}
