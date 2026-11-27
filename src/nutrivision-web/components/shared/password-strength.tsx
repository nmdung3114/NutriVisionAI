import { evaluatePassword } from "@/lib/password";
import { cn } from "@/lib/utils";

/** Màu vạch theo điểm (1 → 4): đỏ PTIT, cam, xanh nhạt, xanh lá. */
const BAR = ["", "bg-ptit border-ptit", "bg-orange border-orange", "bg-leaf/70 border-leaf/70", "bg-leaf border-leaf"];

export function PasswordStrength({ password }: { password: string }) {
  const s = evaluatePassword(password);
  if (!password) return null;
  const rules = [
    { ok: s.checks.length, text: "Ít nhất 8 ký tự" },
    { ok: s.checks.letter, text: "Có chữ cái" },
    { ok: s.checks.digit, text: "Có chữ số" },
  ];
  const tip =
    s.valid && s.score < 4
      ? !s.checks.mixedCase
        ? "Gợi ý: kết hợp chữ hoa và chữ thường để mật khẩu mạnh hơn."
        : "Gợi ý: thêm ký tự đặc biệt hoặc dài từ 12 ký tự để đạt “Rất mạnh”."
      : null;
  return (
    <div className="mt-0.5 grid gap-1.5" aria-live="polite">
      <div className="grid grid-cols-4 gap-1.5" aria-hidden>
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={cn(
              "h-[7px] rounded-[6px_3px_7px_3px] border border-rule bg-paper-2 transition-colors",
              s.score >= i && BAR[s.score],
            )}
          />
        ))}
      </div>
      <div className="flex items-baseline justify-between gap-2.5 text-[12.5px] text-pencil">
        <span>Độ mạnh mật khẩu</span>
        <b className="font-hand text-[15px] font-normal text-ink-2">{s.label}</b>
      </div>
      <ul className="flex flex-wrap gap-x-3.5 gap-y-1 text-[12.5px]">
        {rules.map((r) => (
          <li key={r.text} className={r.ok ? "text-leaf-deep" : "text-ptit-deep"}>
            <span aria-hidden className="font-bold">
              {r.ok ? "✓ " : "✗ "}
            </span>
            <span className="sr-only">{r.ok ? "Đạt: " : "Chưa đạt: "}</span>
            {r.text}
          </li>
        ))}
      </ul>
      {tip && <p className="serif-note text-[12.5px]">{tip}</p>}
    </div>
  );
}
