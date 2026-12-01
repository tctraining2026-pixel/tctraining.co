export type RoleId = "super" | "admin" | "editor" | "support" | "viewer";

export type Permission =
  | "dashboard"
  | "content"
  | "blog"
  | "media"
  | "seo"
  | "ads"
  | "users"
  | "tickets"
  | "settings"
  | "monitor";

export type User = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: RoleId;
  avatar: string;
  active: boolean;
  lastSeen: string;
};

export type Role = {
  id: RoleId;
  name: string;
  permissions: Permission[];
};

export type BlockType =
  | "hero"
  | "rich"
  | "quote"
  | "stats"
  | "cards"
  | "cta"
  | "image"
  | "gallery"
  | "faq"
  | "steps"
  | "list"
  | "split"
  | "video"
  | "divider"
  | "contact";

export type TextPair = { t: string; d: string };

export type BlockData = {
  kicker?: string;
  title?: string;
  lead?: string;
  body?: string;
  html?: string;
  by?: string;
  cta?: string;
  href?: string;
  src?: string;
  alt?: string;
  caption?: string;
  images?: string[];
  items?: TextPair[];
  flip?: boolean;
  style?: string;
};

export type PageBlock = {
  id: string;
  type: BlockType;
  hidden?: boolean;
  data: BlockData;
};

export type PageTheme = {
  width: "narrow" | "normal" | "wide";
  hero: "navy" | "cream" | "split";
  density: "compact" | "normal" | "relaxed";
};

export type CmsPage = {
  id: string;
  title: string;
  slug: string;
  template: string;
  content: string;
  seoTitle: string;
  seoDesc: string;
  published: boolean;
  updatedAt: string;
  blocks: PageBlock[];
  theme: PageTheme;
  cover?: string;
  excerpt?: string;
  featured?: boolean;
};

export type PageTemplateDef = {
  id: string;
  name: string;
  desc: string;
  category: string;
  blocks: PageBlock[];
  theme: PageTheme;
  builtin?: boolean;
};

export type Post = {
  id: string;
  title: string;
  titleEn?: string;
  slug: string;
  categoryId: string;
  excerpt: string;
  excerptEn?: string;
  content: string;
  cover: string;
  coverAlt?: string;
  published: boolean;
  featured?: boolean;
  seoTitle: string;
  seoDesc: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  author?: string;
  tags?: string[];
};

export type Category = {
  id: string;
  name: string;
  nameEn: string;
  slug: string;
  desc?: string;
};

export type BlogSettings = {
  titleAr: string;
  titleEn: string;
  leadAr: string;
  leadEn: string;
};

export type MenuLocation = "header" | "footer" | "mobile" | "legal" | "sidebar";

export type MenuItem = {
  id: string;
  label: string;
  labelAr: string;
  labelEn: string;
  url: string;
  visible: boolean;
  target: "_self" | "_blank";
  highlight?: boolean;
  children?: MenuItem[];
};

export type Menu = {
  id: string;
  name: string;
  location: MenuLocation;
  enabled: boolean;
  items: MenuItem[];
};

export type AdPlacement = "home-hero" | "home-mid" | "sidebar" | "footer" | "blog-top";

export type Ad = {
  id: string;
  name: string;
  placement: AdPlacement;
  image: string;
  url: string;
  active: boolean;
  alt?: string;
  startAt?: string;
  endAt?: string;
  impressions?: number;
  clicks?: number;
};

export type MediaItem = {
  id: string;
  name: string;
  src: string;
  type: string;
  createdAt: string;
  alt?: string;
  folder?: string;
  bytes?: number;
  favorite?: boolean;
};

export type Notice = {
  id: string;
  title: string;
  body: string;
  detail?: string;
  image?: string;
  type: "info" | "success" | "warning" | "error";
  channel?: "system" | "content" | "ticket" | "security";
  link?: string;
  read: boolean;
  at: string;
};

export type ErrorLevel = "fatal" | "error" | "warning" | "info";
export type ErrorKind = "js" | "promise" | "network" | "security" | "form" | "system" | "sample";
export type ErrorStatus = "open" | "resolved" | "ignored";

export type AppError = {
  id: string;
  message: string;
  source: string;
  at: string;
  level: ErrorLevel;
  kind: ErrorKind;
  status: ErrorStatus;
  count: number;
  lastSeen: string;
  fingerprint: string;
  stack?: string;
  url?: string;
  line?: number;
  col?: number;
  userAgent?: string;
  actor?: string;
  note?: string;
  env?: "public" | "admin";
};

export type ErrorMonitorSettings = {
  captureJs: boolean;
  capturePromise: boolean;
  captureResource: boolean;
  toastOnNew: boolean;
  toastOnRepeat: boolean;
  maxKeep: number;
  ignoreContains: string[];
};

export type TicketReply = { id: string; from: string; body: string; at: string };

export type Ticket = {
  id: string;
  subject: string;
  from: string;
  message: string;
  status: "open" | "pending" | "closed";
  at: string;
  priority?: "low" | "normal" | "high";
  category?: string;
  assignee?: string;
  replies?: TicketReply[];
};

export type Redirect = {
  id: string;
  from: string;
  to: string;
  code: 301 | 302;
  active?: boolean;
  hits?: number;
  note?: string;
};

export type Visit = { day: string; count: number; unique: number };

export type Settings = {
  siteName: string;
  siteUrl: string;
  email: string;
  phone: string;
  city: string;
  description: string;
  cloudflare: { zone: string; proxy: boolean; cache: boolean };
  security: SecuritySettings;
  robots: string;
  trackingId: string;
  tracking: {
    enabled: boolean;
    ga4: string;
    cloudflare: string;
    pixel: string;
    honorDnt: boolean;
    goals: { contact: boolean; methodology: boolean; blog: boolean; cta: boolean };
  };
  noticesPref: {
    toasts: boolean;
    sound: boolean;
    digest: boolean;
  };
  seo: {
    titleSuffix: string;
    defaultDesc: string;
    ogImage: string;
    twitter: string;
    indexable: boolean;
    focusKw: string;
  };
  seoCore: { path: string; name: string; title: string; desc: string }[];
  sitemap: {
    includeCore: boolean;
    includeBlog: boolean;
    includePages: boolean;
    extra: string[];
    freqCore: string;
    freqBlog: string;
    freqPages: string;
  };
  site: SiteIdentity;
  errorsPref: ErrorMonitorSettings;
  blog: BlogSettings;
};

export type SecurityEvent = {
  id: string;
  at: string;
  type: "login-ok" | "login-fail" | "lock" | "register-block" | "form-block" | "rate";
  message: string;
};

export type SecuritySettings = {
  maxVisitsPerHour: number;
  captcha: boolean;
  maintenance: boolean;
  lockPublic: boolean;
  maintenanceAr: string;
  maintenanceEn: string;
  maxFormPerHour: number;
  maxLoginAttempts: number;
  lockMinutes: number;
  blockOnVisitLimit: boolean;
  honeypot: boolean;
  minSubmitSeconds: number;
  captchaOnLogin: boolean;
  allowRegister: boolean;
  allowForgot: boolean;
  sessionMinutes: number;
  minPasswordLength: number;
  requireStrongPassword: boolean;
  hideDemoHint: boolean;
  logFailedLogins: boolean;
  forceHttps: boolean;
  noReferrer: boolean;
  blockIframe: boolean;
  disableRightClick: boolean;
  disableCopy: boolean;
  disableSelect: boolean;
  blockedPaths: string[];
  blockedWords: string[];
  allowedEmails: string[];
  events: SecurityEvent[];
};

export type SiteOffice = {
  enabled: boolean;
  legalNameAr: string;
  legalNameEn: string;
  cr: string;
  license: string;
  cityAr: string;
  cityEn: string;
  addressAr: string;
  addressEn: string;
  phone: string;
  fax: string;
  whatsapp: string;
  email: string;
};

export type SiteIdentity = {
  brandAr: string;
  brandEn: string;
  shortAr: string;
  shortEn: string;
  lineAr: string;
  lineEn: string;
  sloganAr: string;
  sloganEn: string;
  instituteAr: string;
  instituteEn: string;
  logo: string;
  partnerLineAr: string;
  partnerLineEn: string;
  footerLegalAr: string;
  footerLegalEn: string;
  rightsAr: string;
  rightsEn: string;
  defaultLang: "ar" | "en";
  showLangSwitch: boolean;
  colors: { navy: string; gold: string; cream: string };
  social: { twitter: string; linkedin: string; instagram: string; youtube: string; whatsapp: string };
  hoursAr: string;
  hoursEn: string;
  mapKsa: string;
  mapEg: string;
  formEmail: string;
  ksa: SiteOffice;
  egypt: SiteOffice;
};

export type AdminState = {
  users: User[];
  roles: Role[];
  sessionId: string | null;
  pages: CmsPage[];
  pageTemplates: PageTemplateDef[];
  posts: Post[];
  categories: Category[];
  menus: Menu[];
  ads: Ad[];
  media: MediaItem[];
  notices: Notice[];
  errors: AppError[];
  tickets: Ticket[];
  redirects: Redirect[];
  visits: Visit[];
  settings: Settings;
};

export const ROLE_LABEL: Record<RoleId, string> = {
  super: "مدير أعلى",
  admin: "مدير",
  editor: "محرر",
  support: "دعم فني",
  viewer: "مشاهد",
};
