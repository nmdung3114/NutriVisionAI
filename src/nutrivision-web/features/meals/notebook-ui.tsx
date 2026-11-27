import { cn } from "@/lib/utils";

/**
 * Mảnh giao diện "sổ tay" dùng riêng cho khu vực bữa ăn
 * (đầu trang có gạch chân vẽ tay, thanh tô bút chì, chip, hộp thoại tờ giấy).
 */

/** Đầu trang: tiêu đề viết tay, một phần được gạch chân đỏ kiểu bút dạ. */
export function NotebookHead({
  title,
  highlight,
  crumb,
  note,
  meta,
  actions,
  className,
}: {
  title: string;
  /** Phần chữ được gạch chân (đứng sau `title`). */
  highlight?: string;
  crumb?: React.ReactNode;
  note?: React.ReactNode;
  /** Hàng chip/thông tin dưới tiêu đề. */
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-6 mt-1.5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between", className)}>
      <div className="min-w-0">
        {crumb && <div className="mb-1 text-[13px] text-pencil">{crumb}</div>}
        <h1 className="h-page text-ink">
          {title}
          {highlight && (
            <>
              {" "}
              <span className="squiggle">{highlight}</span>
            </>
          )}
        </h1>
        {note && <p className="serif-note mt-2 text-[15px]">{note}</p>}
        {meta && <div className="mt-2.5 flex flex-wrap items-center gap-2">{meta}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/** Thanh tiến độ tô bút chì (viền giấy, sọc chéo). */
export function PencilBar({
  value,
  color,
  className,
  label,
}: {
  /** % (0–100+), tự cắt ở 100. */
  value: number;
  /** Màu tô; mặc định xanh lá. */
  color?: string;
  className?: string;
  label?: string;
}) {
  const v = Math.max(0, Math.min(value, 100));
  return (
    <div
      className={cn("h-2.5 overflow-hidden rounded-full border border-rule bg-paper-2", className)}
      {...(label
        ? { role: "progressbar", "aria-label": label, "aria-valuenow": Math.round(value), "aria-valuemin": 0, "aria-valuemax": 100 }
        : { "aria-hidden": true })}
    >
      <span className="pencil-fill block h-full rounded-full bg-leaf transition-[width] duration-500" style={{ width: `${v}%`, ...(color ? { backgroundColor: color } : null) }} />
    </div>
  );
}

const CHIP = "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold";

/** Chip "AI" viền đứt đỏ – bữa ăn tạo từ ảnh AI nhận diện. */
export function AiChip({ children = "AI", className }: { children?: React.ReactNode; className?: string }) {
  return <span className={cn(CHIP, "border-[1.5px] border-dashed border-ptit bg-sheet text-ptit", className)}>{children}</span>;
}

export type ChipTone = "ok" | "warn" | "bad" | "info" | "plain";
const TONES: Record<ChipTone, string> = {
  ok: "border-leaf/35 bg-leaf-soft text-leaf-deep",
  warn: "border-star/45 bg-star-soft text-warn",
  bad: "border-ptit/30 bg-ptit-soft text-ptit-deep",
  info: "border-water/35 bg-water-soft text-info",
  plain: "border-rule bg-paper-2 text-ink-2",
};

export function NoteChip({ tone = "plain", className, children, title }: { tone?: ChipTone; className?: string; children: React.ReactNode; title?: string }) {
  return (
    <span className={cn(CHIP, TONES[tone], className)} title={title}>
      {children}
    </span>
  );
}

/** Lớp cho AlertDialogContent / DialogContent: tờ giấy viền vẽ tay. */
export const PAPER_DIALOG = "rounded-wobble border-[1.5px] border-rule bg-sheet shadow-lift";
/** Tiêu đề hộp thoại viết tay. */
export const PAPER_DIALOG_TITLE = "font-hand text-[22px] font-normal leading-tight";
