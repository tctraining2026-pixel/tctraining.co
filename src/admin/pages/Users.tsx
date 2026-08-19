import { useAdmin } from "../context";
import { Btn, Card, Dropzone, Field, Shell, inputCls } from "../ui";

export function ProfilePage() {
  const { session, patch, pushToast } = useAdmin();
  if (!session) return null;
  return (
    <Shell title="الملف الشخصي">
      <Card className="max-w-lg space-y-4">
        <span className="grid h-20 w-20 place-items-center overflow-hidden rounded-2xl bg-navy text-2xl text-gold">
          {session.avatar ? <img src={session.avatar} alt="" className="h-full w-full object-cover" /> : session.name.slice(0, 1)}
        </span>
        <Field label="الاسم">
          <input
            className={inputCls}
            value={session.name}
            onChange={(e) =>
              patch((s) => {
                const u = s.users.find((x) => x.id === session.id);
                if (u) u.name = e.target.value;
                return s;
              })
            }
          />
        </Field>
        <Dropzone
          onFiles={(files) => {
            const f = files[0];
            if (!f) return;
            const r = new FileReader();
            r.onload = () =>
              patch((s) => {
                const u = s.users.find((x) => x.id === session.id);
                if (u) u.avatar = String(r.result);
                return s;
              });
            r.readAsDataURL(f);
          }}
        />
        <Btn onClick={() => pushToast({ title: "حُدّث الملف", type: "success" })}>حفظ</Btn>
      </Card>
    </Shell>
  );
}
