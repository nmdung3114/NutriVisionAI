"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, LogOut, Menu, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/providers/auth-provider";
import { LogoMark } from "@/components/shared/logo";
import { SidebarContent } from "./sidebar";
import { UserAvatar } from "./user-avatar";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export function Topbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  if (!user) return null;
  const isAdmin = user.vaiTro === "ADMIN";

  return (
    <header className="sticky top-0 z-20 mx-auto flex h-[68px] w-full max-w-6xl items-center gap-3 bg-paper px-4 lg:static lg:px-8">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Mở menu">
            <Menu className="size-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[280px] bg-sheet p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Menu</SheetTitle>
            <SheetDescription>Điều hướng NutriVision AI</SheetDescription>
          </SheetHeader>
          <SidebarContent onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>

      <Link href={isAdmin ? "/admin" : "/dashboard"} aria-label={isAdmin ? "NutriVision – về bàn quản trị" : "NutriVision – về trang tổng quan"} className="flex items-center gap-2 lg:hidden">
        <LogoMark className="size-9" />
        <span className="font-hand text-[22px] text-leaf-deep">
          Nutri<span className="text-ptit">Vision</span>
        </span>
      </Link>
      <span className="flex-1" />

      <ThemeToggle />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className="flex items-center gap-2.5 rounded-full border-[1.5px] border-rule bg-sheet p-1 outline-none transition-shadow hover:shadow-paper focus-visible:ring-2 focus-visible:ring-star sm:pr-3"
            aria-label="Menu người dùng"
          >
            <UserAvatar name={user.hoTen} url={user.anhDaiDienUrl} className="size-[34px]" />
            <span className="hidden min-w-0 text-left leading-tight sm:block">
              <b className="block max-w-[160px] truncate text-sm">{user.hoTen}</b>
              <small className="block text-[11.5px] text-pencil">{isAdmin ? "Quản trị viên" : "Sổ tay của mình"}</small>
            </span>
            <ChevronDown className="hidden size-4 text-pencil sm:block" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel>
            <p className="truncate font-bold">{user.hoTen}</p>
            <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
            {isAdmin && <p className="mt-1 text-xs font-semibold text-ptit">Quản trị viên</p>}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/profile">
              <UserCircle /> Hồ sơ cá nhân
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => void logout()} variant="destructive">
            <LogOut /> Đăng xuất
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
