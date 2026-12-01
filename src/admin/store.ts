import { builtinTemplates } from "./cms/catalog";
import { hydrateCategory, hydratePost } from "./cms/blogModel";
import { hydrateMenu, newItem } from "./cms/menuModel";
import { cloneBlocks, hydratePage } from "./cms/model";
import { hydrateError } from "./errors";
import type {
  AdminState,
  Ad,
  AppError,
  Category,
  CmsPage,
  MediaItem,
  Menu,
  Notice,
  Post,
  Redirect,
  Role,
  Settings,
  SiteIdentity,
  SiteOffice,
  Ticket,
  User,
  Visit,
} from "./types";

const KEY = "tanweer-admin-v1";

const now = () => new Date().toISOString();

const visits: Visit[] = Array.from({ length: 14 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() - (13 - i));
  const count = 80 + Math.round(Math.sin(i / 2) * 40) + i * 6;
  return {
    day: d.toISOString().slice(0, 10),
    count,
    unique: Math.round(count * 0.72),
  };
});

const roles: Role[] = [
  {
    id: "super",
    name: "مدير أعلى",
    permissions: ["dashboard", "content", "blog", "media", "seo", "ads", "users", "tickets", "settings", "monitor"],
  },
  {
    id: "admin",
    name: "مدير",
    permissions: ["dashboard", "content", "blog", "media", "seo", "ads", "tickets", "monitor"],
  },
  {
    id: "editor",
    name: "محرر",
    permissions: ["dashboard", "content", "blog", "media"],
  },
  {
    id: "support",
    name: "دعم فني",
    permissions: ["dashboard", "tickets", "monitor"],
  },
  {
    id: "viewer",
    name: "مشاهد",
    permissions: ["dashboard"],
  },
];

const users: User[] = [
  {
    id: "u1",
    name: "عبدالله العتيبي",
    email: "admin@tanweer.sa",
    password: "Tanweer@2030",
    role: "super",
    avatar: "/brand/logo.png",
    active: true,
    lastSeen: now(),
  },
  {
    id: "u2",
    name: "نورة القحطاني",
    email: "noura@tanweer.sa",
    password: "editor123",
    role: "editor",
    avatar: "",
    active: true,
    lastSeen: now(),
  },
  {
    id: "u3",
    name: "خالد السعيد",
    email: "khaled@tanweer.sa",
    password: "support123",
    role: "support",
    avatar: "",
    active: true,
    lastSeen: now(),
  },
];

const aboutTpl = builtinTemplates().find((t) => t.id === "about");
const legalTpl = builtinTemplates().find((t) => t.id === "legal");

const pages: CmsPage[] = [
  hydratePage({
    id: "p1",
    title: "من نحن",
    slug: "about",
    template: "about",
    content: "<p>شركة تنوير للحلول الإدارية والتدريب — رؤية تطويرية لمستقبل أفضل.</p>",
    seoTitle: "من نحن | تنوير",
    seoDesc: "تعرّف على شركة تنوير ومنهجيتها في التدريب والاستشارات.",
    published: true,
    updatedAt: now(),
    blocks: aboutTpl ? cloneBlocks(aboutTpl.blocks) : undefined,
    theme: aboutTpl?.theme,
  }),
  hydratePage({
    id: "p2",
    title: "الخصوصية",
    slug: "privacy",
    template: "legal",
    content: "<p>سياسة الخصوصية — مسودة جاهزة للتخصيص.</p>",
    seoTitle: "سياسة الخصوصية | تنوير",
    seoDesc: "كيف نحمي بيانات زوار موقع تنوير.",
    published: false,
    updatedAt: now(),
    blocks: legalTpl ? cloneBlocks(legalTpl.blocks) : undefined,
    theme: legalTpl?.theme,
  }),
];

const categories: Category[] = [
  { id: "c1", name: "التدريب", nameEn: "Training", slug: "training", desc: "قياس الأثر وتصميم البرامج" },
  { id: "c2", name: "الاستشارات", nameEn: "Consulting", slug: "consulting", desc: "حلول إدارية قابلة للتنفيذ" },
  { id: "c3", name: "رؤية 2030", nameEn: "Vision 2030", slug: "vision-2030", desc: "مواءمة التنمية الوطنية" },
];

const posts: Post[] = [
  hydratePost({
    id: "a1",
    title: "كيف نقيس أثر البرامج التدريبية؟",
    titleEn: "How we measure training impact",
    slug: "measuring-training-impact",
    categoryId: "c1",
    excerpt: "منهجية تنوير في قياس الأثر بعد التنفيذ، لا الاكتفاء بحضور الدورة.",
    excerptEn: "Tanweer measures impact after delivery — not just attendance.",
    content: "<p>نبدأ بقياس الاحتياج، ثم نصمّم البرنامج، ونغلق بدراسة الأثر على أداء الجهة.</p><p>المؤشرات تُتفق عليها قبل التنفيذ حتى يكون التقرير مفهومًا للإدارة.</p>",
    cover: "/brand/hero-1.png",
    published: true,
    featured: true,
    seoTitle: "قياس أثر التدريب | مدونة تنوير",
    seoDesc: "مقال عن قياس أثر البرامج التدريبية وفق منهجية تنوير.",
    createdAt: now(),
    author: "فريق تنوير",
    tags: ["أثر", "تدريب", "قياس"],
  }),
  hydratePost({
    id: "a2",
    title: "الاستشارات الذكية للمنشآت",
    titleEn: "Smart consulting for organizations",
    slug: "smart-consulting",
    categoryId: "c2",
    excerpt: "استشارات تربط التطوير الإداري بأهداف المنشأة.",
    excerptEn: "Consulting that ties capability work to organizational goals.",
    content: "<p>نقدّم استشارات عملية قابلة للتنفيذ داخل بيئة العمل، من التشخيص حتى التوصية.</p>",
    cover: "/brand/hero-2.png",
    published: true,
    seoTitle: "الاستشارات الذكية | مدونة تنوير",
    seoDesc: "نظرة على خدمات الاستشارات في تنوير.",
    createdAt: now(),
    author: "فريق تنوير",
    tags: ["استشارات", "منشآت"],
  }),
];

const menus: Menu[] = [
  {
    id: "m1",
    name: "القائمة الرئيسية",
    location: "header",
    enabled: true,
    items: [
      newItem({ id: "i1", labelAr: "الرئيسية", labelEn: "Home", url: "/" }),
      newItem({ id: "i2", labelAr: "عن تنوير", labelEn: "About", url: "/about" }),
      newItem({
        id: "i3",
        labelAr: "الخدمات",
        labelEn: "Services",
        url: "/services",
        children: [
          newItem({ id: "i3a", labelAr: "البرامج", labelEn: "Programs", url: "/programs" }),
          newItem({ id: "i3b", labelAr: "القطاعات", labelEn: "Sectors", url: "/sectors" }),
        ],
      }),
      newItem({ id: "i4", labelAr: "المنهجية", labelEn: "Methodology", url: "/methodology" }),
      newItem({ id: "i5", labelAr: "المدونة", labelEn: "Blog", url: "/blog" }),
      newItem({ id: "i6", labelAr: "تواصل", labelEn: "Contact", url: "/contact", highlight: true }),
    ],
  },
  {
    id: "m2",
    name: "تذييل الموقع",
    location: "footer",
    enabled: true,
    items: [
      newItem({ id: "f1", labelAr: "القطاعات", labelEn: "Sectors", url: "/sectors" }),
      newItem({ id: "f2", labelAr: "البرامج", labelEn: "Programs", url: "/programs" }),
      newItem({ id: "f3", labelAr: "المدونة", labelEn: "Blog", url: "/blog" }),
      newItem({ id: "f4", labelAr: "تواصل", labelEn: "Contact", url: "/contact" }),
    ],
  },
  {
    id: "m3",
    name: "روابط قانونية",
    location: "legal",
    enabled: true,
    items: [
      newItem({ id: "l1", labelAr: "من نحن", labelEn: "About", url: "/p/about" }),
      newItem({ id: "l2", labelAr: "الخصوصية", labelEn: "Privacy", url: "/p/privacy" }),
    ],
  },
];

const ads: Ad[] = [
  {
    id: "ad1",
    name: "شريط الرؤية",
    placement: "home-hero",
    image: "/brand/hero-3.png",
    url: "/contact",
    active: true,
    alt: "تواصل مع تنوير",
    startAt: new Date().toISOString().slice(0, 10),
    impressions: 1840,
    clicks: 96,
  },
  {
    id: "ad2",
    name: "منهجية الأثر",
    placement: "home-mid",
    image: "/brand/hero-1.png",
    url: "/methodology",
    active: true,
    alt: "اكتشف منهجية تنوير",
    impressions: 920,
    clicks: 71,
  },
  {
    id: "ad3",
    name: "مدونة تنوير",
    placement: "blog-top",
    image: "/brand/hero-2.png",
    url: "/blog",
    active: false,
    alt: "رؤى تنوير",
    impressions: 210,
    clicks: 8,
  },
];

const media: MediaItem[] = [
  { id: "md1", name: "الشعار", src: "/brand/logo.png", type: "image/png", createdAt: now(), folder: "الهوية", alt: "شعار تنوير", favorite: true },
  { id: "md2", name: "غلاف 1", src: "/brand/hero-1.png", type: "image/png", createdAt: now(), folder: "الأغلفة", alt: "غلاف الرئيسية" },
  { id: "md3", name: "غلاف 2", src: "/brand/hero-2.png", type: "image/png", createdAt: now(), folder: "الأغلفة", alt: "رؤية 2030" },
  { id: "md4", name: "غلاف 3", src: "/brand/hero-3.png", type: "image/png", createdAt: now(), folder: "الأغلفة", alt: "التدريب والاستشارات" },
];

const notices: Notice[] = [
  {
    id: "n1",
    title: "تم نشر مقال جديد",
    body: "مقال «كيف نقيس أثر البرامج التدريبية؟» أصبح متاحًا في المدونة.",
    image: "/brand/hero-1.png",
    type: "success",
    channel: "content",
    link: "/admin/blog",
    detail: "افتح المدونة لمراجعة المقال المنشور وتثبيت وسمه أو تمييزه إن لزم.",
    read: false,
    at: now(),
  },
  {
    id: "n2",
    title: "تحديث السيو",
    body: "يُفضّل مراجعة وصف صفحة الخدمات قبل الفهرسة.",
    type: "warning",
    channel: "system",
    link: "/admin/seo",
    read: false,
    at: now(),
  },
  {
    id: "n3",
    title: "تذكرة جديدة",
    body: "طلب برنامج قيادي من hr@example.sa بانتظار الرد.",
    type: "info",
    channel: "ticket",
    link: "/admin/tickets",
    read: true,
    at: now(),
  },
];

const errors: AppError[] = [
  {
    id: "e1",
    message: "تعذّر تحميل صورة الغلاف مؤقتًا",
    source: "MediaGallery",
    at: now(),
    level: "warning",
    kind: "network",
    status: "open",
    count: 3,
    lastSeen: now(),
    fingerprint: "fp-media-cover",
    url: "/admin/media",
    env: "admin",
    stack: "Error: Failed to fetch\n    at loadCover (MediaGallery.tsx:41)",
  },
  {
    id: "e2",
    message: "Cannot read properties of undefined (reading 'title')",
    source: "BlogPost",
    at: now(),
    level: "error",
    kind: "js",
    status: "open",
    count: 1,
    lastSeen: now(),
    fingerprint: "fp-blog-title",
    url: "/blog/sample",
    line: 58,
    col: 12,
    env: "public",
    stack: "TypeError: Cannot read properties of undefined\n    at BlogPost (PublicExtras.tsx:58:12)",
  },
  {
    id: "e3",
    message: "رفض الوعد: فشل إرسال التتبع",
    source: "unhandledrejection",
    at: now(),
    level: "error",
    kind: "promise",
    status: "resolved",
    count: 2,
    lastSeen: now(),
    fingerprint: "fp-track-reject",
    url: "/",
    env: "public",
    note: "أُغلق بعد تعطيل بكسل تجريبي",
  },
];

const tickets: Ticket[] = [
  {
    id: "t1",
    subject: "طلب برنامج قيادي",
    from: "hr@example.sa",
    message: "نود معرفة تفاصيل برنامج القيادات الوسطى لجهة حكومية في الرياض.",
    status: "open",
    at: now(),
    priority: "high",
    category: "برامج",
    assignee: "u3",
    replies: [],
  },
  {
    id: "t2",
    subject: "استفسار عن المنهجية",
    from: "training@example.sa",
    message: "هل يمكن تطبيق الخطوات الثماني داخل إدارة الموارد البشرية؟",
    status: "pending",
    at: now(),
    priority: "normal",
    category: "استشارة",
    assignee: "u1",
    replies: [{ id: "tr1", from: "عبدالله العتيبي", body: "نعم، نبدأ بتشخيص الاحتياج ثم نصمّم المسار.", at: now() }],
  },
  {
    id: "t3",
    subject: "شكر بعد ورشة",
    from: "team@example.sa",
    message: "تم تنفيذ الورشة بنجاح. نرغب في تقرير الأثر.",
    status: "closed",
    at: now(),
    priority: "low",
    category: "متابعة",
    replies: [],
  },
];

const redirects: Redirect[] = [
  { id: "r1", from: "/ksa", to: "/contact", code: 301, active: true, hits: 42, note: "مسار قديم للسعودية" },
  { id: "r2", from: "/egypt", to: "/contact", code: 301, active: true, hits: 18, note: "مسار قديم لمصر" },
  { id: "r3", from: "/quote", to: "/contact", code: 302, active: false, hits: 0, note: "طلب عرض سعر أُزيل من الواجهة" },
];

const settings: Settings = {
  siteName: "تنوير للحلول الإدارية والتدريب",
  siteUrl: "https://tanweer.sa",
  email: "info@tanweer.sa",
  phone: "+966 11 XXX XXXX",
  city: "الرياض",
  description: "رؤية تطويرية لمستقبل أفضل",
  cloudflare: { zone: "", proxy: true, cache: true },
  security: {
    maxVisitsPerHour: 200,
    captcha: true,
    maintenance: false,
    lockPublic: false,
    maintenanceAr: "الموقع قيد الصيانة حاليًا. نعود قريبًا.",
    maintenanceEn: "The site is currently under maintenance. We will be back soon.",
    maxFormPerHour: 8,
    maxLoginAttempts: 5,
    lockMinutes: 15,
    blockOnVisitLimit: false,
    honeypot: true,
    minSubmitSeconds: 3,
    captchaOnLogin: false,
    allowRegister: false,
    allowForgot: true,
    sessionMinutes: 60,
    minPasswordLength: 8,
    requireStrongPassword: true,
    hideDemoHint: true,
    logFailedLogins: true,
    forceHttps: false,
    noReferrer: false,
    blockIframe: true,
    disableRightClick: false,
    disableCopy: false,
    disableSelect: false,
    blockedPaths: [],
    blockedWords: [],
    allowedEmails: [],
    events: [],
  },
  robots: `User-agent: *
Allow: /
Disallow: /admin
Sitemap: https://tanweer.sa/sitemap.xml`,
  trackingId: "TW-2030",
  tracking: {
    enabled: true,
    ga4: "",
    cloudflare: "",
    pixel: "",
    honorDnt: true,
    goals: { contact: true, methodology: true, blog: true, cta: true },
  },
  noticesPref: { toasts: true, sound: false, digest: false },
  blog: {
    titleAr: "رؤى تنوير",
    titleEn: "Tanweer Insights",
    leadAr: "مقالات في قياس أثر التدريب والاستشارات الذكية وربطها بأداء الجهة.",
    leadEn: "Notes on measuring training impact and smart consulting tied to organizational performance.",
  },
  errorsPref: {
    captureJs: true,
    capturePromise: true,
    captureResource: true,
    toastOnNew: true,
    toastOnRepeat: false,
    maxKeep: 200,
    ignoreContains: ["ResizeObserver", "Script error."],
  },
  seo: {
    titleSuffix: " | تنوير",
    defaultDesc: "رؤية تطويرية لمستقبل أفضل — تدريب واستشارات في المملكة العربية السعودية.",
    ogImage: "/brand/hero-1.png",
    twitter: "@tanweer",
    indexable: true,
    focusKw: "التدريب والاستشارات",
  },
  seoCore: [
    { path: "/", name: "الرئيسية", title: "تنوير للحلول الإدارية والتدريب", desc: "نصمّم برامج التأهيل والاستشارات الذكية ونقيس أثرها على أداء الجهة." },
    { path: "/about", name: "عن تنوير", title: "من نحن | تنوير", desc: "تعرّف على شركة تنوير ومنهجيتها في التدريب والاستشارات." },
    { path: "/services", name: "الخدمات", title: "خدمات تنوير | تدريب واستشارات", desc: "خدمات تدريبية واستشارات ذكية للجهات الحكومية والخاصة والتعليمية." },
    { path: "/methodology", name: "المنهجية", title: "منهجية تنوير من ثماني خطوات", desc: "من التشخيص حتى قياس الأثر — تنفيذ منضبط وتقرير قابل للقياس." },
    { path: "/programs", name: "البرامج", title: "البرامج التدريبية | تنوير", desc: "برامج قيادية وتأهيلية مصمّمة حسب احتياج الجهة." },
    { path: "/sectors", name: "القطاعات", title: "القطاعات التي نخدمها | تنوير", desc: "الحكومي، الخاص، والتعليمي في المملكة العربية السعودية." },
    { path: "/contact", name: "تواصل", title: "تواصل معنا | تنوير", desc: "اطلب برنامجًا أو استشارة عبر مكاتب تنوير." },
    { path: "/blog", name: "المدونة", title: "مدونة تنوير", desc: "رؤى في قياس أثر التدريب والاستشارات الذكية." },
  ],
  sitemap: {
    includeCore: true,
    includeBlog: true,
    includePages: true,
    extra: [],
    freqCore: "weekly",
    freqBlog: "weekly",
    freqPages: "monthly",
  },
  site: {
    brandAr: "شركة تنوير للحلول الإدارية والتدريب",
    brandEn: "Tanweer for Administrative Solutions & Training",
    shortAr: "تنوير",
    shortEn: "Tanweer",
    lineAr: "للحلول الإدارية والتدريب",
    lineEn: "Admin solutions & training",
    sloganAr: "رؤية تطويرية لمستقبل أفضل",
    sloganEn: "A developmental vision for a better future",
    instituteAr: "معهد حلول الريادة والفنون للتدريب",
    instituteEn: "Leadership and Arts Solutions Training Institute",
    logo: "/brand/logo.png",
    partnerLineAr: "شريك تنمية القدرات البشرية للجهات الحكومية والخاصة والتعليمية",
    partnerLineEn: "A human-capability partner for government, private, and education entities",
    footerLegalAr: "",
    footerLegalEn: "",
    rightsAr: "جميع الحقوق محفوظة",
    rightsEn: "All rights reserved",
    defaultLang: "ar",
    showLangSwitch: true,
    colors: { navy: "#12243c", gold: "#c4a056", cream: "#f6f1e6" },
    social: { twitter: "", linkedin: "", instagram: "", youtube: "", whatsapp: "966506371254" },
    hoursAr: "الأحد–الخميس · 8:00–17:00",
    hoursEn: "Sun–Thu · 8:00–17:00",
    mapKsa: "",
    mapEg: "",
    formEmail: "info@tctraining.co",
    ksa: {
      enabled: true,
      legalNameAr: "شركة تنوير للحلول الإدارية والتدريب",
      legalNameEn: "Tanweer for Administrative Solutions & Training",
      cr: "",
      license: "",
      cityAr: "المدينة المنورة",
      cityEn: "Madinah",
      addressAr: "المملكة العربية السعودية، المدينة المنورة، حي المطار، حبيب ابن فويك، الرمز البريدي 42341، رقم الوحدة 3",
      addressEn: "Unit 3, Habib Ibn Fuwaik, Al-Matar District, Madinah 42341, Saudi Arabia",
      phone: "+966506371254",
      fax: "+966148300575",
      whatsapp: "966506371254",
      email: "info@tctraining.co",
    },
    egypt: {
      enabled: true,
      legalNameAr: "شركة تنوير للحلول الإدارية والتدريب",
      legalNameEn: "Tanweer for Administrative Solutions & Training",
      cr: "",
      license: "",
      cityAr: "القاهرة",
      cityEn: "Cairo",
      addressAr: "1 ميدان روكسي، الدور السادس، مكتب رقم A1، غرفة المحافظة 1، 4460220 القاهرة، الرمز البريدي 11311، مصر",
      addressEn: "1 Roxy Square, 6th floor, Office A1, Governorate Room 1, Cairo 4460220, Postal code 11311, Egypt",
      phone: "+966506371554 · +20122289142",
      fax: "",
      whatsapp: "966506371554",
      email: "info@tctraining.co",
    },
  },
};

export const seed: AdminState = {
  users,
  roles,
  sessionId: null,
  pages,
  pageTemplates: [],
  posts,
  categories,
  menus,
  ads,
  media,
  notices,
  errors,
  tickets,
  redirects,
  visits,
  settings,
};

function staleOffice(office: Partial<SiteOffice> | undefined) {
  if (!office) return true;
  const blob = `${office.addressAr ?? ""} ${office.addressEn ?? ""} ${office.phone ?? ""} ${office.email ?? ""} ${office.cr ?? ""} ${office.license ?? ""}`;
  return /يُستبدل|\[|X{2,}|tanweer\.example/i.test(blob);
}

function mergeSite(fresh: SiteIdentity, saved: Partial<SiteIdentity> | undefined): SiteIdentity {
  const social = { ...fresh.social, ...saved?.social };
  if (!social.whatsapp || /x/i.test(social.whatsapp)) social.whatsapp = fresh.social.whatsapp;
  const office = (key: "ksa" | "egypt"): SiteOffice => {
    const current = saved?.[key];
    if (staleOffice(current)) return fresh[key];
    return { ...fresh[key], ...current, fax: current?.fax || fresh[key].fax };
  };
  return {
    ...fresh,
    ...saved,
    formEmail: !saved?.formEmail || saved.formEmail === "info@tanweer.sa" ? fresh.formEmail : saved.formEmail,
    footerLegalAr: !saved?.footerLegalAr || /مؤقتة|يُستبدل/.test(saved.footerLegalAr) ? fresh.footerLegalAr : saved.footerLegalAr,
    footerLegalEn: !saved?.footerLegalEn || /placeholder/i.test(saved.footerLegalEn) ? fresh.footerLegalEn : saved.footerLegalEn,
    colors: { ...fresh.colors, ...saved?.colors },
    social,
    ksa: office("ksa"),
    egypt: office("egypt"),
  };
}

export function loadState(): AdminState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(seed);
    const parsed = JSON.parse(raw) as Partial<AdminState>;
    const base = structuredClone(seed);
    return {
      ...base,
      ...parsed,
      errors: (parsed.errors ?? base.errors).map(hydrateError),
      pages: (parsed.pages ?? base.pages).map((p) => hydratePage(p)),
      pageTemplates: parsed.pageTemplates ?? base.pageTemplates,
      menus: (parsed.menus ?? base.menus).map((m) => hydrateMenu(m)),
      posts: (parsed.posts ?? base.posts).map((p) => hydratePost(p)),
      categories: (parsed.categories ?? base.categories).map((c) => hydrateCategory(c)),
      settings: {
        ...base.settings,
        ...parsed.settings,
        cloudflare: { ...base.settings.cloudflare, ...parsed.settings?.cloudflare },
        security: {
          ...base.settings.security,
          ...parsed.settings?.security,
          blockedPaths: parsed.settings?.security?.blockedPaths ?? base.settings.security.blockedPaths,
          blockedWords: parsed.settings?.security?.blockedWords ?? base.settings.security.blockedWords,
          allowedEmails: parsed.settings?.security?.allowedEmails ?? base.settings.security.allowedEmails,
          events: parsed.settings?.security?.events ?? base.settings.security.events,
        },
        tracking: {
          ...base.settings.tracking,
          ...parsed.settings?.tracking,
          goals: { ...base.settings.tracking.goals, ...parsed.settings?.tracking?.goals },
        },
        noticesPref: { ...base.settings.noticesPref, ...parsed.settings?.noticesPref },
        blog: { ...base.settings.blog, ...parsed.settings?.blog },
        errorsPref: {
          ...base.settings.errorsPref,
          ...parsed.settings?.errorsPref,
          ignoreContains: parsed.settings?.errorsPref?.ignoreContains ?? base.settings.errorsPref.ignoreContains,
        },
        seo: { ...base.settings.seo, ...parsed.settings?.seo },
        seoCore: parsed.settings?.seoCore?.length ? parsed.settings.seoCore : base.settings.seoCore,
        sitemap: {
          ...base.settings.sitemap,
          ...parsed.settings?.sitemap,
          extra: parsed.settings?.sitemap?.extra ?? base.settings.sitemap.extra,
        },
        site: mergeSite(base.settings.site, parsed.settings?.site),
      },
    };
  } catch {
    return structuredClone(seed);
  }
}

export function saveState(state: AdminState) {
  const { ...rest } = state;
  localStorage.setItem(KEY, JSON.stringify(rest));
}

export function uid(prefix = "id") {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}
