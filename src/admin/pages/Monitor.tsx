import { Shell } from "../ui";

export function AlertsPage() {
  const alerts = [
    { id: 1, title: "اكتمال فهرسة صفحة الخدمات", tone: "نجاح لطيف" },
    { id: 2, title: "اقترب حد الزيارات من الامتلاء", tone: "تنبيه هادئ" },
    { id: 3, title: "تذكرة جديدة من عميل محتمل", tone: "متابعة" },
  ];
  return (
    <Shell title="التنبيهات" subtitle="عرض لطيف وغير مزعج لحالة النظام">
      <div className="space-y-3">
        {alerts.map((a) => (
          <div
            key={a.id}
            className="flex items-center justify-between rounded-2xl border border-gold/30 bg-gradient-to-l from-white to-cream px-5 py-4"
          >
            <div>
              <p className="font-semibold text-navy">{a.title}</p>
              <p className="text-xs text-gold-dark">{a.tone}</p>
            </div>
            <span className="text-2xl text-gold">✦</span>
          </div>
        ))}
      </div>
    </Shell>
  );
}
