"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/shared/logo";
import { useAuth } from "@/providers/auth-provider";
import { ADMIN_NAV, USER_NAV, isActive, type NavItem } from "./nav-items";
import { cn } from "@/lib/utils";

export function NavList({ items, onNavigate, plain }: { items: NavItem[]; onNavigate?: () => void; plain?: boolean }) {
  const pathname = usePathname();
  return (
    <ul className="grid gap-1">
      {items.map((item) => {
        const active = isActive(pathname, item);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[15px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-star",
                active
                  ? plain
                    ? "bg-leaf-soft font-semibold text-leaf-deep"
                    : "bg-leaf-soft font-bold text-leaf-deep"
                  : "font-medium text-ink-2 hover:bg-paper-2",
              )}
            >
              <item.icon className="size-5 shrink-0" strokeWidth={1.8} />
              {item.label}
              {/* dải ruy-băng đánh dấu trang đang mở */}
              {active && !plain && (
                <span
                  aria-hidden
                  className="absolute -right-6 top-1.5 h-[calc(100%-12px)] w-3 bg-ptit [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)]"
                />
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function NavLabel({ children, plain }: { children: React.ReactNode; plain?: boolean }) {
  return (
    <p className={cn("mx-2.5 mb-1 mt-2 text-pencil", plain ? "text-xs font-semibold uppercase tracking-wider" : "font-hand text-[15px]")}>
      {children}
    </p>
  );
}

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth();
  const isAdmin = user?.vaiTro === "ADMIN";
  return (
    <div className="flex h-full flex-col gap-5 px-[18px] pb-[18px] pt-6">
      <div className="px-1.5">
        <Logo href={isAdmin ? "/admin" : "/dashboard"} />
      </div>
      <nav aria-label="Điều hướng chính" className="grid gap-1">
        {isAdmin ? (
          <>
            <NavLabel plain>Quản trị</NavLabel>
            <NavList items={ADMIN_NAV} onNavigate={onNavigate} plain />
          </>
        ) : (
          <>
            <NavLabel>Sổ tay của mình</NavLabel>
            <NavList items={USER_NAV} onNavigate={onNavigate} />
          </>
        )}
      </nav>
    </div>
  );
}

export function Sidebar() {
  const { user } = useAuth();
  const isAdmin = user?.vaiTro === "ADMIN";
  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-30 hidden w-[268px] overflow-y-auto bg-sheet lg:block",
        isAdmin ? "border-r border-rule" : "border-r-2 border-dashed border-rule",
      )}
    >
      {/* đường lề đỏ như vở */}
      {!isAdmin && <span aria-hidden className="pointer-events-none absolute inset-y-0 right-3.5 w-0.5 bg-ptit/30" />}
      <SidebarContent />
    </aside>
  );
}
