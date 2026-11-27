import { BookOpen, Camera, ChartLine, House, Scale, ShieldCheck, ScrollText, UserRound, Users, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  /** Nhãn ngắn cho thanh dưới trên điện thoại. */
  short: string;
  icon: LucideIcon;
  /** Chỉ active khi khớp chính xác đường dẫn. */
  exact?: boolean;
}

export const USER_NAV: NavItem[] = [
  { href: "/dashboard", label: "Tổng quan hôm nay", short: "Hôm nay", icon: House },
  { href: "/meals/new", label: "Ghi bữa ăn", short: "Ghi bữa", icon: Camera },
  { href: "/meals", label: "Nhật ký ăn uống", short: "Nhật ký", icon: BookOpen, exact: true },
  { href: "/reports", label: "Báo cáo", short: "Báo cáo", icon: ChartLine },
  { href: "/tracking", label: "Cân nặng & nước", short: "Cân nặng", icon: Scale },
  { href: "/profile", label: "Hồ sơ của mình", short: "Hồ sơ", icon: UserRound },
];

export const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Thống kê hệ thống", short: "Thống kê", icon: ShieldCheck, exact: true },
  { href: "/admin/users", label: "Người dùng", short: "Người dùng", icon: Users },
  { href: "/admin/logs", label: "Nhật ký hệ thống", short: "Nhật ký", icon: ScrollText },
];

export function isActive(pathname: string, item: NavItem): boolean {
  if (item.exact) return pathname === item.href || (item.href === "/meals" && /^\/meals\/(?!new|review)[^/]+/.test(pathname));
  return pathname === item.href || pathname.startsWith(item.href + "/");
}
