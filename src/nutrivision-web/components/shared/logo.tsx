import Link from "next/link";
import { cn } from "@/lib/utils";

/** Dấu hiệu NutriVision: chiếc lá vẽ tay + ngôi sao vàng (lấy từ logo PTIT). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("size-11 shrink-0", className)} aria-hidden>
      <path d="M8 38C8 20 20 8 41 7c1 21-11 33-29 33" fill="#8fc45a" stroke="#23592f" strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 36C20 27 27 20 37 12" fill="none" stroke="#23592f" strokeWidth="2" strokeLinecap="round" />
      <path
        d="m35 27 2.1 4.3 4.7.7-3.4 3.3.8 4.7-4.2-2.2-4.2 2.2.8-4.7-3.4-3.3 4.7-.7z"
        fill="#f2b705"
        stroke="#9b6c00"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({ href = "/", className, compact = false }: { href?: string; className?: string; compact?: boolean }) {
  return (
    <Link
      href={href}
      aria-label="NutriVision – sổ tay dinh dưỡng"
      className={cn("inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-star", className)}
    >
      <LogoMark className={compact ? "size-9" : undefined} />
      <span className="leading-none">
        <span className={cn("block font-hand text-leaf-deep", compact ? "text-[22px]" : "text-[26px]")}>
          Nutri<span className="text-ptit">Vision</span>
        </span>
        {!compact && <span className="mt-1 block text-[11px] tracking-wide text-pencil">sổ tay dinh dưỡng · PTIT</span>}
      </span>
    </Link>
  );
}

/** Thẻ nhỏ mang logo Học viện Công nghệ Bưu chính Viễn thông. */
export function SchoolCard({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-[46px_1fr] items-center gap-2.5 rounded-wobble border-[1.5px] border-rule bg-paper p-2.5", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/ptit-logo.png" alt="Logo Học viện Công nghệ Bưu chính Viễn thông" width={46} height={46} className="size-[46px]" />
      <p className="text-[11.5px] leading-snug text-ink-2">
        <b className="text-ptit">
          Học viện Công nghệ
          <br />
          Bưu chính Viễn thông
        </b>
        <br />
        Đồ án tốt nghiệp 2026
      </p>
    </div>
  );
}
