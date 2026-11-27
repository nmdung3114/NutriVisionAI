"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { formatDate, todayStr, weekdayName } from "@/lib/date";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/admin", no: "I.", label: "Thống kê" },
  { href: "/admin/users", no: "II.", label: "Người dùng" },
  { href: "/admin/logs", no: "III.", label: "Nhật ký", long: " hệ thống" },
];

/** Đầu trang "sổ trực": tiêu đề, phiếu trực (người trực + ngày thật) và các nhãn chia mục. */
export function AdminHeader({ crumb, title, description, extra }: { crumb: string; title: string; description: string; extra?: React.ReactNode }) {
  const { user } = useAuth();
  const pathname = usePathname();
  const today = todayStr();
  return (
    <>
      <div className="mt-1.5 grid items-end gap-5 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <p className="text-[13px] text-pencil">
            Bàn quản trị · <span className="text-ink-2">{crumb}</span>
          </p>
          <h1 className="h-page mt-1 text-ink">
            <span className="squiggle">{title}</span>
          </h1>
          <p className="serif-note mt-3 max-w-[640px] text-[15px]">{description}</p>
        </div>
        <aside
          aria-label="Phiếu trực"
          className="relative min-w-0 rounded-[4px] border-[1.5px] border-rule bg-sheet py-2.5 pl-4 pr-16 text-[13px] leading-[26px] text-ink-2 shadow-paper lg:min-w-[300px]"
          style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent 0 25px, var(--grid) 25px 26px)" }}
        >
          <div className="font-hand text-[17px] tracking-[.5px] text-ptit">SỔ TRỰC HỆ THỐNG · QUYỂN 01</div>
          <div>
            Người trực: <b className="text-ink">{user?.hoTen}</b>
          </div>
          <div>
            Ngày: <b className="text-ink">{weekdayName(today)}, {formatDate(today)}</b>
          </div>
          {extra ?? (
            <div>
              Mọi thao tác khóa / đổi vai trò <b className="text-ink">đều vào nhật ký</b>
            </div>
          )}
          <div className="stamp absolute -top-3.5 right-1.5 size-[62px]! text-[10px] lg:-top-5 lg:-right-1 lg:size-[74px]!" aria-hidden>
            <span>
              PTIT<b className="text-[12.5px]!">QUẢN TRỊ</b>đã trực
            </span>
          </div>
        </aside>
      </div>

      <nav aria-label="Các mục quản trị" className="mt-6 flex gap-1 overflow-x-auto [scrollbar-width:none] sm:pl-2.5">
        {TABS.map((t) => {
          const active = t.href === "/admin" ? pathname === "/admin" : pathname.startsWith(t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative inline-flex flex-none items-center gap-2 rounded-t-[10px] border-[1.5px] border-b-0 border-rule px-3 pb-[9px] pt-2 text-[13.5px] font-semibold text-ink-2 outline-offset-2 sm:px-[18px] sm:text-sm",
                active ? "z-[1] -mb-[1.5px] border-t-[3px] border-t-ptit bg-sheet pt-[7px] text-ink" : "bg-paper-2 hover:text-ink",
              )}
            >
              <span className={cn("font-hand text-[15px]", active ? "text-ptit" : "text-pencil")}>{t.no}</span>
              <span>
                {t.label}
                {t.long && <span className="max-sm:hidden">{t.long}</span>}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}

/** Quyển sổ kế toán: tờ giấy có đường chỉ đỏ kép ở lề trái. */
export function LedgerBook({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <section
      aria-label={label}
      className={cn(
        "relative rounded-[4px_12px_12px_12px] border-[1.5px] border-rule bg-sheet py-[18px] pl-[22px] pr-3.5 shadow-paper sm:rounded-[4px_14px_14px_14px] sm:px-6 sm:py-[22px]",
        className,
      )}
    >
      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-1.5 w-[5px] border-x-[1.5px] border-ptit/45 sm:left-2" />
      <div className="relative">{children}</div>
    </section>
  );
}

export function SectionTitle({ title, chip, className }: { title: React.ReactNode; chip?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-3 flex flex-wrap items-baseline gap-2.5", className)}>
      <h2 className="h-card text-[21px]! text-ink">{title}</h2>
      <span aria-hidden className="min-w-10 flex-1 -translate-y-1 border-b-[1.5px] border-dashed border-rule max-sm:hidden" />
      {chip && <span className="rounded-full border border-rule bg-paper-2 px-2.5 py-0.5 text-xs font-semibold text-ink-2">{chip}</span>}
    </div>
  );
}

/** Giấy nhớ ghim ở cuối trang. */
export function NoteSticky({ title, tone, tilt, children }: { title: React.ReactNode; tone?: "pink" | "blue" | "green"; tilt?: string; children: React.ReactNode }) {
  return (
    <article className={cn("sticky-note", tone && `sticky-${tone}`)} style={tilt ? { transform: `rotate(${tilt})` } : undefined}>
      <span className="pin" aria-hidden />
      <h4>{title}</h4>
      <div className="text-[13.5px] leading-relaxed">{children}</div>
    </article>
  );
}
