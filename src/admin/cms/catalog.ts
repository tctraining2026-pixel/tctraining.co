import type { PageTemplateDef } from "../types";
import { block, defaultTheme, pairs } from "./model";

const navy = defaultTheme();
const cream = { ...defaultTheme(), hero: "cream" as const };
const split = { ...defaultTheme(), hero: "split" as const };
const wide = { ...defaultTheme(), width: "wide" as const };

export function builtinTemplates(): PageTemplateDef[] {
  return [
    {
      id: "blank",
      name: "صفحة فارغة",
      desc: "بداية حرّة: بطل ونص",
      category: "أساسي",
      builtin: true,
      theme: navy,
      blocks: [
        block("hero", { kicker: "تنوير", title: "عنوان الصفحة", lead: "اكتب المقدمة هنا." }),
        block("rich", { html: "<p>المحتوى الرئيسي.</p>" }),
      ],
    },
    {
      id: "about",
      name: "من نحن",
      desc: "هوية، قيم، واقتباس",
      category: "هوية",
      builtin: true,
      theme: navy,
      blocks: [
        block("hero", { kicker: "الشركة", title: "تنوير للحلول الإدارية والتدريب", lead: "رؤية تطويرية لمستقبل أفضل." }),
        block("quote", { title: "نبني القدرة ثم نقيس أثرها على الجهة — لا نكتفي بإقامة نشاط.", by: "منهجية تنوير" }),
        block("cards", {
          title: "قيم العمل",
          items: pairs([
            ["الانضباط", "تنفيذ واضح ومسؤول"],
            ["الأثر", "نتيجة قابلة للقياس"],
            ["الشراكة", "قرب من احتياج الجهة"],
          ]),
        }),
        block("split", {
          title: "حضور سعودي بهوية راسخة",
          body: "نخدم الجهات الحكومية والخاصة والتعليمية من الرياض، بهوية بصرية كحلية وذهبية.",
          src: "/brand/hero-1.png",
        }),
        block("cta", { title: "تعرّف على منهجيتنا", lead: "ثماني خطوات من التشخيص حتى قياس الأثر.", cta: "المنهجية", href: "/methodology" }),
      ],
    },
    {
      id: "landing",
      name: "صفحة هبوط",
      desc: "عنوان قوي وأرقام ودعوة",
      category: "تسويق",
      builtin: true,
      theme: wide,
      blocks: [
        block("hero", { kicker: "برنامج جديد", title: "تأهيل يصنع أثرًا داخل الجهة", lead: "تصميم، تنفيذ، ثم قياس — لا دورة منفصلة عن العمل.", cta: "اطلب تواصلًا", href: "/contact" }),
        block("stats", { items: pairs([["8", "خطوات"], ["360°", "تشخيص"], ["KSA", "هوية محلية"]]) }),
        block("cards", {
          title: "لماذا تنوير",
          items: pairs([
            ["تشخيص أولًا", "نفهم الفجوة قبل التصميم"],
            ["تنفيذ منضبط", "جدول ومخرجات واضحة"],
            ["قياس الأثر", "تقرير يساعد القرار"],
          ]),
        }),
        block("cta", { title: "ابدأ من احتياج جهتكم", cta: "تواصل معنا", href: "/contact", lead: "مكتب الرياض جاهز للتنسيق." }),
      ],
    },
    {
      id: "legal",
      name: "قانونية",
      desc: "خصوصية أو شروط",
      category: "قانوني",
      builtin: true,
      theme: cream,
      blocks: [
        block("hero", { kicker: "نظامي", title: "سياسة الخصوصية", lead: "مسودة جاهزة للاستبدال بالنص المعتمد." }),
        block("rich", { html: "<p>نوضح هنا كيف تُجمع البيانات وتُستخدم. استبدل هذه الفقرة بالنص القانوني النهائي.</p><p>لا نبيع بيانات الزوار، ونقيّد الوصول إلى لوحة التحكم.</p>" }),
        block("list", { title: "حقوق الزائر", items: pairs([["الاطلاع", ""], ["التصحيح", ""], ["الحذف عند الإمكان", ""]]) }),
      ],
    },
    {
      id: "program",
      name: "برنامج تدريبي",
      desc: "أهداف ومسار ومخرجات",
      category: "برامج",
      builtin: true,
      theme: navy,
      blocks: [
        block("hero", { kicker: "برنامج", title: "القيادات الوسطى", lead: "برنامج مصمّم حسب احتياج الجهة الحكومية أو الخاصة." }),
        block("list", { title: "الأهداف", items: pairs([["رفع جاهزية القرار", ""], ["تحسين جودة المتابعة", ""], ["ربط التدريب بالأداء", ""]]) }),
        block("steps", { title: "مسار التقديم", items: pairs([["تحليل احتياج", "مقابلات ووثائق"], ["تصميم الحقيبة", "مواءمة محلية"], ["تنفيذ", "قاعات أو هجين"], ["قياس", "مؤشرات وأثر"]]) }),
        block("faq", { title: "أسئلة الجهة", items: pairs([["هل يُخصَّص المحتوى؟", "نعم، بعد التشخيص."], ["ما مدة التنفيذ؟", "تُحدد في العرض الفني."]]) }),
        block("cta", { title: "اطلب هذا البرنامج", cta: "تواصل", href: "/contact", lead: "نجهّز الفريق ثم نقيس الأثر." }),
      ],
    },
    {
      id: "faq",
      name: "أسئلة شائعة",
      desc: "صفحة إجابات مركّزة",
      category: "محتوى",
      builtin: true,
      theme: cream,
      blocks: [
        block("hero", { kicker: "دعم", title: "أسئلة يتكرر طرحها", lead: "إجابات مختصرة قبل التواصل." }),
        block("faq", {
          title: "عام",
          items: pairs([
            ["أين مقرّكم؟", "الرياض، مع مكتب في القاهرة."],
            ["هل تقدّمون برامج عن بُعد؟", "نعم عند مناسبة الاحتياج."],
            ["كيف يُقاس الأثر؟", "بمؤشرات تُتفق عليها قبل التنفيذ."],
          ]),
        }),
        block("cta", { title: "لم تجد إجابتك؟", cta: "راسلنا", href: "/contact", lead: "فريق تنوير يرد على استفسارات الجهات." }),
      ],
    },
    {
      id: "campaign",
      name: "حملة",
      desc: "إعلان مركز ودعوة سريعة",
      category: "تسويق",
      builtin: true,
      theme: split,
      blocks: [
        block("hero", { kicker: "حملة", title: "موسم بناء القدرات 2030", lead: "برامج قيادية وتأهيلية مربوطة بمستهدفات الجهة.", cta: "سجّل اهتمامك", href: "/contact", src: "/brand/hero-3.png" }),
        block("stats", { items: pairs([["90", "يوم تنفيذ"], ["4", "مسارات"], ["1", "تقرير أثر"]]) }),
        block("cta", { title: "احجز جلسة تشخيص", cta: "تواصل", href: "/contact", lead: "بدون التزام تعاقدي في الخطوة الأولى." }),
      ],
    },
    {
      id: "article",
      name: "مقال طويل",
      desc: "قراءة هادئة مع اقتباس",
      category: "محتوى",
      builtin: true,
      theme: { ...cream, width: "narrow" },
      blocks: [
        block("hero", { kicker: "رؤية", title: "التدريب الذي يُقاس", lead: "لماذا لا يكفي حضور القاعة." }),
        block("rich", { html: "<p>الأثر يبدأ من سؤال الجهة: ما الذي يجب أن يتغيّر بعد البرنامج؟</p><p>تنوير تربط التصميم بهذه الإجابة ثم تقيسها.</p>" }),
        block("quote", { title: "ما لا يُقاس لا يُدار — وما لا يُدار لا يتحوّل إلى قدرة.", by: "تنوير" }),
        block("rich", { html: "<p>أكمل المقال هنا بالشواهد المحلية والممارسات العالمية.</p>" }),
      ],
    },
    {
      id: "gallery",
      name: "معرض",
      desc: "صور الهوية والأنشطة",
      category: "محتوى",
      builtin: true,
      theme: wide,
      blocks: [
        block("hero", { kicker: "معرض", title: "من هوية تنوير", lead: "كحلي وذهبي وحضور سعودي." }),
        block("gallery", { images: ["/brand/hero-1.png", "/brand/hero-2.png", "/brand/hero-3.png"] }),
        block("cta", { title: "استخدم هذه الهوية في موادكم", cta: "تواصل", href: "/contact", lead: "نشارك الدليل البصري عند الاتفاق." }),
      ],
    },
    {
      id: "partnership",
      name: "شراكة",
      desc: "عرض تعاون مؤسسي",
      category: "تسويق",
      builtin: true,
      theme: navy,
      blocks: [
        block("hero", { kicker: "شراكة", title: "نبني مع الجهات لا لأجلها فقط", lead: "شراكة تنمية قدرات بشرية بعقد واضح ومخرجات." }),
        block("split", { title: "نموذج التعاون", body: "تشخيص مشترك، تصميم مشترك، تنفيذ منضبط، تقرير أثر للإدارة العليا.", src: "/brand/hero-2.png" }),
        block("cards", { title: "ما الذي تكسبه الجهة", items: pairs([["وضوح", "نطاق ومؤشرات"], ["سرعة", "مسار من ثماني خطوات"], ["ثقة", "هوية محلية ومساءلة"]]) }),
        block("cta", { title: "لنناقش مذكرة تفاهم", cta: "تواصل", href: "/contact", lead: "الرياض أولًا، وامتداد عند الحاجة." }),
      ],
    },
    {
      id: "announce",
      name: "إعلان",
      desc: "خبر قصير وواضح",
      category: "تشغيلي",
      builtin: true,
      theme: cream,
      blocks: [
        block("hero", { kicker: "بيان", title: "تحديث مهم", lead: "أدخل نص الإعلان هنا." }),
        block("rich", { html: "<p>تفاصيل الإعلان للزوار والجهات الشريكة.</p>" }),
        block("cta", { title: "للاستفسار", cta: "تواصل", href: "/contact", lead: "" }),
      ],
    },
    {
      id: "event",
      name: "فعالية",
      desc: "موعد ومسار وتسجيل",
      category: "برامج",
      builtin: true,
      theme: split,
      blocks: [
        block("hero", { kicker: "فعالية", title: "ملتقى تحويل التدريب إلى أثر", lead: "نصف يوم للقيادات المعنية بالتأهيل.", cta: "سجّل", href: "/contact" }),
        block("stats", { items: pairs([["09:00", "البداية"], ["الرياض", "المكان"], ["محدود", "المقاعد"]]) }),
        block("steps", { title: "البرنامج", items: pairs([["افتتاح", "سياق رؤية 2030"], ["ورشة", "مؤشرات الأثر"], ["حوار", "تجارب جهات"]]) }),
        block("contact", { title: "التسجيل عبر تنوير", lead: "أكد حضورك قبل أسبوع من الموعد." }),
      ],
    },
    {
      id: "vision",
      name: "رؤية 2030",
      desc: "ربط الخدمات بالمستهدفات",
      category: "هوية",
      builtin: true,
      theme: navy,
      blocks: [
        block("hero", { kicker: "رؤية السعودية 2030", title: "تنمية قدرات تخدم المستهدفات", lead: "برامج واستشارات مربوطة بمؤشرات الجهة لا بعدد الساعات." }),
        block("quote", { title: "الإنسان محور التنمية — والتأهيل الجاد أداة تنفيذ.", by: "سياق الرؤية" }),
        block("cards", { title: "كيف نساهم", items: pairs([["الحكومي", "جاهزية وكفاءة"], ["الخاص", "إنتاجية وقيادة"], ["التعليمي", "مواءمة مخرجات"]]) }),
        block("cta", { title: "اطلب مواءمة مع مستهدفاتكم", cta: "تواصل", href: "/contact", lead: "" }),
      ],
    },
    {
      id: "services",
      name: "خدمات مختصرة",
      desc: "عرض خدمات في صفحة واحدة",
      category: "تسويق",
      builtin: true,
      theme: wide,
      blocks: [
        block("hero", { kicker: "خدمات", title: "تدريب · استشارات · قياس", lead: "ثلاثة مداخل لنفس الانضباط." }),
        block("cards", { title: "المسارات", items: pairs([["تدريب مؤسسي", "حقائب حسب الاحتياج"], ["استشارات ذكية", "تشخيص وحلول"], ["قياس أثر", "تقارير للقرار"]]) }),
        block("split", { title: "من القاعة إلى المؤشر", body: "لا نغلق الملف عند آخر يوم تدريب. نربط السلوك والنتيجة.", src: "/brand/hero-3.png", flip: true }),
        block("cta", { title: "استعرض المنهجية كاملة", cta: "المنهجية", href: "/methodology", lead: "" }),
      ],
    },
    {
      id: "voices",
      name: "شهادات",
      desc: "اقتباسات وبطاقات رأي",
      category: "تسويق",
      builtin: true,
      theme: cream,
      blocks: [
        block("hero", { kicker: "شركاء", title: "ماذا قالت الجهات", lead: "نماذج قابلة للاستبدال بنصوص معتمدة." }),
        block("quote", { title: "انتقل النقاش من عدد المتدربين إلى أثر الوحدة.", by: "مسؤول تطوير — جهة حكومية" }),
        block("cards", { title: "ملامح التجربة", items: pairs([["وضوح العقد", "نطاق ومخرجات"], ["انضباط التنفيذ", "جدول ثابت"], ["تقرير مفهوم", "لغة الإدارة"]]) }),
      ],
    },
    {
      id: "contact",
      name: "تواصل مختصر",
      desc: "صفحة اتصال بديلة",
      category: "تشغيلي",
      builtin: true,
      theme: navy,
      blocks: [
        block("hero", { kicker: "تواصل", title: "مكاتب تنوير", lead: "الرياض أولًا — والقاهرة عند الحاجة." }),
        block("contact", { title: "ابدأ بطلب واضح", lead: "صف الجهة والاحتياج وسنعود إليك." }),
        block("split", { title: "أو عبر النموذج العام", body: "صفحة التواصل الرئيسة تجمع النموذجين والمكاتب.", src: "/brand/hero-1.png" }),
        block("cta", { title: "النموذج الكامل", cta: "تواصل", href: "/contact", lead: "" }),
      ],
    },
    {
      id: "report",
      name: "تقرير",
      desc: "أرقام ثم سرد",
      category: "محتوى",
      builtin: true,
      theme: { ...navy, width: "narrow" },
      blocks: [
        block("hero", { kicker: "تقرير", title: "ملخص أثر ربع سنوي", lead: "أدخل أرقام الجهة هنا." }),
        block("stats", { items: pairs([["12", "برنامج"], ["340", "مشارك"], ["4.6", "رضا"]]) }),
        block("rich", { html: "<p>تحليل مختصر للنتائج والدروس المستفادة.</p>" }),
        block("list", { title: "التوصيات", items: pairs([["تثبيت مسار القياس", ""], ["توسيع القيادات الوسطى", ""]]) }),
      ],
    },
    {
      id: "career",
      name: "وظائف",
      desc: "فرص الانضمام لفريق تنوير",
      category: "تشغيلي",
      builtin: true,
      theme: cream,
      blocks: [
        block("hero", { kicker: "وظائف", title: "انضم إلى تنوير", lead: "نبحث عن من يقدّر الانضباط والأثر." }),
        block("cards", { title: "ما الذي يميز العمل معنا", items: pairs([["هوية واضحة", "سعودية ورصينة"], ["عمل له معنى", "قدرة بشرية"], ["معايير عالية", "جودة قبل الكم"]]) }),
        block("list", { title: "أدوار مفتوحة", items: pairs([["مستشار تدريب", "الرياض"], ["منسق برامج", "الرياض"]]) }),
        block("cta", { title: "أرسل سيرتك", cta: "تواصل", href: "/contact", lead: "اذكر الدور في الرسالة." }),
      ],
    },
  ];
}

export const TEMPLATE_CATS = ["الكل", "أساسي", "هوية", "تسويق", "برامج", "محتوى", "قانوني", "تشغيلي", "مخصص"];
