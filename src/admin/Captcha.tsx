import { useEffect, useState } from "react";
import { Field, inputCls } from "./ui";

function roll() {
  const a = 2 + Math.floor(Math.random() * 8);
  const b = 1 + Math.floor(Math.random() * 7);
  return { a, b, sum: a + b };
}

export function MathCaptcha({
  resetKey,
  onValid,
  label = "للتحقق: كم يساوي الناتج؟",
}: {
  resetKey: number;
  onValid: (ok: boolean) => void;
  label?: string;
}) {
  const [q, setQ] = useState(roll);
  const [val, setVal] = useState("");

  useEffect(() => {
    setQ(roll());
    setVal("");
    onValid(false);
  }, [resetKey]);

  return (
    <Field label={`${label} ${q.a} + ${q.b}`}>
      <input
        className={inputCls}
        inputMode="numeric"
        value={val}
        onChange={(e) => {
          const next = e.target.value;
          setVal(next);
          onValid(Number(next) === q.sum);
        }}
        required
      />
    </Field>
  );
}
