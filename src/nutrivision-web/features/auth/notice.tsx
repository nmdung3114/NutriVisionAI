import { AlertCircle, CheckCircle2, Clock, Info, MailCheck, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "err" | "ok" | "info" | "warn";

const TONE: Record<Tone, string> = {
  err: "bg-ptit-soft border-ptit/30 text-ptit-deep",
  ok: "bg-leaf-soft border-leaf/30 text-leaf-deep",
  info: "bg-water-soft border-water/35 text-info",
  warn: "bg-star-soft border-star/45 text-warn",
};

/** Hộp thông báo kiểu sổ tay (lỗi / thành công / thông tin / cảnh báo). */
export function Notice({
  tone,
  title,
  children,
  role,
  icon: Icon = tone === "err" ? AlertCircle : tone === "ok" ? MailCheck : tone === "warn" ? Clock : Info,
  className,
}: {
  tone: Tone;
  title?: React.ReactNode;
  children?: React.ReactNode;
  role?: "alert" | "status";
  icon?: React.ComponentType<{ className?: string }>;
  className?: string;
}) {
  return (
    <div role={role} className={cn("flex items-start gap-3 rounded-xl border-[1.5px] px-4 py-3 text-sm", TONE[tone], className)}>
      <Icon className="mt-px size-5 shrink-0" aria-hidden />
      <div className="min-w-0 space-y-0.5">
        {title && <p className="font-bold">{title}</p>}
        {children && <div className={title ? "text-[13.5px] opacity-90" : undefined}>{children}</div>}
      </div>
    </div>
  );
}

/** Biểu tượng trạng thái tròn méo kiểu vẽ tay. */
export function StateIcon({ tone }: { tone: Tone }) {
  const Icon = tone === "ok" ? CheckCircle2 : tone === "err" ? XCircle : tone === "warn" ? Clock : Info;
  const cls = {
    ok: "text-leaf-deep bg-leaf-soft",
    err: "text-ptit bg-ptit-soft",
    info: "text-info bg-water-soft",
    warn: "text-warn bg-star-soft",
  }[tone];
  return (
    <span
      aria-hidden
      className={cn("mx-auto mb-1.5 grid size-16 place-items-center rounded-[47%_53%_50%_50%/52%_48%_52%_48%] border-2", cls)}
    >
      <Icon className="size-[30px]" />
    </span>
  );
}

/** Khối ghi chú viền nét đứt (vd. "Chưa nhận được email xác thực?"). */
export function NoteBlock({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("grid gap-2.5 rounded-wobble border-[1.5px] border-dashed border-[var(--grid-strong)] bg-sheet/60 px-4 py-3.5 text-left", className)}>
      <h3 className="font-hand text-[19px] leading-tight">{title}</h3>
      {children}
    </div>
  );
}
