"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/admin", label: "Thống kê" },
  { href: "/admin/users", label: "Người dùng" },
  { href: "/admin/logs", label: "Nhật ký", long: " hệ thống" },
];

/** Đầu trang quản trị: tiêu đề, mô tả và thanh chuyển mục gọn gàng. */
export function AdminHeader({ crumb, title, description, extra }: { crumb: string; title: string; description?: string; extra?: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <>
      <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-pencil">
            Quản trị · <span className="text-ink-2">{crumb}</span>
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h1>
          {description && <p className="mt-1.5 max-w-[640px] text-sm text-ink-2">{description}</p>}
        </div>
        {extra && (
          <div className="rounded-lg border border-rule bg-sheet px-3.5 py-2 text-xs text-ink-2 shadow-xs">
            {extra}
          </div>
        )}
      </div>

      <nav aria-label="Các mục quản trị" className="mt-5 flex gap-1 border-b border-rule overflow-x-auto [scrollbar-width:none]">
        {TABS.map((t) => {
          const active = t.href === "/admin" ? pathname === "/admin" : pathname.startsWith(t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative inline-flex flex-none items-center border-b-2 px-3.5 py-2.5 text-sm font-semibold transition-colors outline-offset-2",
                active ? "border-ptit text-ink" : "border-transparent text-pencil hover:text-ink",
              )}
            >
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

/** Khung nội dung phẳng cho các trang quản trị. */
export function LedgerBook({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <section
      aria-label={label}
      className={cn("rounded-xl border border-rule bg-sheet p-4 shadow-xs sm:p-6", className)}
    >
      {children}
    </section>
  );
}

export function SectionTitle({ title, chip, className }: { title: React.ReactNode; chip?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-3.5 flex flex-wrap items-center justify-between gap-2", className)}>
      <h2 className="text-base font-semibold text-ink sm:text-lg">{title}</h2>
      {chip && <span className="rounded-full border border-rule bg-paper-2 px-2.5 py-0.5 text-xs font-medium text-ink-2">{chip}</span>}
    </div>
  );
}
