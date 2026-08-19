import { useAdmin } from "../context";
import { Btn, Card, Field, Shell, inputCls } from "../ui";

export function CloudflarePage() {
  const { state, patch, pushToast } = useAdmin();
  const c = state.settings.cloudflare;
  return (
    <Shell title="الدمج مع Cloudflare" subtitle="إعدادات جاهزة للوكيل والتخزين المؤقت">
      <Card className="space-y-4">
        <Field label="معرّف المنطقة (Zone ID)">
          <input
            className={inputCls}
            value={c.zone}
            placeholder="xxxxxxxxxxxxxxxx"
            onChange={(e) =>
              patch((s) => {
                s.settings.cloudflare.zone = e.target.value;
                return s;
              })
            }
          />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={c.proxy}
            onChange={(e) =>
              patch((s) => {
                s.settings.cloudflare.proxy = e.target.checked;
                return s;
              })
            }
          />
          تفعيل البروكسي البرتقالي
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={c.cache}
            onChange={(e) =>
              patch((s) => {
                s.settings.cloudflare.cache = e.target.checked;
                return s;
              })
            }
          />
          تخزين مؤقت للصفحات الثابتة
        </label>
        <Btn onClick={() => pushToast({ title: "إعدادات Cloudflare جاهزة للربط", type: "success" })}>حفظ</Btn>
        <p className="text-xs text-muted">
          عند الربط الفعلي يُستخدم Zone ID مع توكن API على الخادم. الواجهة جاهزة دون كشف الأسرار في المتصفح.
        </p>
      </Card>
    </Shell>
  );
}
