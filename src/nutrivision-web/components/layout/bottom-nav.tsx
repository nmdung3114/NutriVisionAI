"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Camera } from "lucide-react";
import { ADMIN_NAV, USER_NAV, isActive, type NavItem } from "./nav-items";
import { useAuth } from "@/providers/auth-provider";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  const isAdmin = user?.vaiTro === "ADMIN";
  const byHref = Object.fromEntries(USER_NAV.map((n) => [n.href, n]));
  const left = [byHref["/dashboard"], byHref["/meals"]].filter((x): x is NavItem => Boolean(x));
  const right = [byHref["/reports"], byHref["/tracking"]].filter((x): x is NavItem => Boolean(x));
  const renderItem = (item: NavItem) => {
    const active = isActive(pathname, item);
    return (
      <li key={item.href} className="flex-1">
        <Link
          href={item.href}
          aria-current={active ? "page" : undefined}
          className={cn(
            "flex flex-col items-center gap-0.5 py-1.5 text-[11px] outline-none focus-visible:ring-2 focus-visible:ring-star",
            active ? "font-bold text-leaf-deep" : "text-pencil",
          )}
        >
          <item.icon className="size-[22px]" strokeWidth={1.8} />
          {item.short}
        </Link>
      </li>
    );
  };
  if (isAdmin || pathname.startsWith("/admin")) {
    return (
      <nav
        aria-label="Điều hướng quản trị"
        className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-dashed border-rule bg-sheet px-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] pt-1.5 lg:hidden"
      >
        <ul className="mx-auto flex max-w-lg items-end">{ADMIN_NAV.map(renderItem)}</ul>
      </nav>
    );
  }
  return (
    <nav
      aria-label="Điều hướng nhanh"
      className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-dashed border-rule bg-sheet px-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] pt-1.5 lg:hidden"
    >
      <ul className="mx-auto flex max-w-lg items-end">
        {left.map(renderItem)}
        <li className="flex flex-1 justify-center">
          <Link
            href="/meals/new"
            aria-label="Ghi bữa ăn"
            className="-mt-6 flex size-14 items-center justify-center rounded-full border-[3px] border-paper bg-ptit text-white shadow-[0_4px_0_var(--ptit-deep),0_10px_18px_-8px_rgba(155,13,36,.6)] outline-none transition-transform active:scale-95 focus-visible:ring-2 focus-visible:ring-star"
          >
            <Camera className="size-[26px]" strokeWidth={1.9} />
          </Link>
        </li>
        {right.map(renderItem)}
      </ul>
    </nav>
  );
}
