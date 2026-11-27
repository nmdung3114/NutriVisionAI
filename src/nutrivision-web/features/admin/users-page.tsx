"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Lock, ScrollText, Search, ShieldCheck, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { initials } from "@/components/layout/user-avatar";
import { adminApi } from "@/lib/api/admin";
import { errorMessage } from "@/lib/api/errors";
import { useDebounced } from "@/hooks/use-debounced";
import { formatDate } from "@/lib/date";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import type { AdminUser, Role } from "@/types/api";
import { AdminHeader, LedgerBook, NoteSticky, SectionTitle } from "./admin-chrome";
import { Pagination } from "./pagination";

const PAGE_SIZE = 20;

/** Nhãn trạng thái dạng con dấu chữ nhật nhỏ. */
const STATUS: Record<string, { label: string; cls: string }> = {
  ACTIVE: { label: "Hoạt động", cls: "text-leaf -rotate-3" },
  PENDING: { label: "Chờ xác thực", cls: "text-warn rotate-2 border-dashed" },
  LOCKED: { label: "Đã khóa", cls: "text-ptit -rotate-[5deg]" },
};

const AVATAR_TONES = ["bg-leaf-soft text-leaf-deep", "bg-star-soft text-warn", "bg-water-soft text-info", "bg-sticky-pink text-ptit-deep", "bg-paper-2 text-ink-2"];

function toneOf(id: string): string {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return AVATAR_TONES[Math.abs(h) % AVATAR_TONES.length];
}

function StatusStamp({ status }: { status: string }) {
  const st = STATUS[status] ?? STATUS.PENDING;
  return (
    <span
      className={cn(
        "m-[3px] inline-block whitespace-nowrap rounded-[4px] border-2 border-current px-2 pb-1 pt-[5px] font-hand text-[13.5px] uppercase leading-none tracking-[.6px] opacity-90 outline outline-1 outline-offset-2 outline-current",
        st.cls,
      )}
    >
      {st.label}
    </span>
  );
}

function RoleChip({ role }: { role: Role }) {
  return role === "ADMIN" ? (
    <span className="inline-flex items-center gap-1 rounded-full border border-ptit/30 bg-ptit-soft px-2.5 py-0.5 text-xs font-semibold text-ptit-deep">
      <ShieldCheck className="size-3.5" aria-hidden /> Quản trị
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full border border-rule bg-paper-2 px-2.5 py-0.5 text-xs font-semibold text-ink-2">Người dùng</span>
  );
}

function Who({ u, self }: { u: AdminUser; self: boolean }) {
  const locked = u.trangThai === "LOCKED";
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span
        aria-hidden
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-full border-2 border-sheet text-[12.5px] font-bold shadow-[0_0_0_1.5px_var(--rule)]",
          u.vaiTro === "ADMIN" ? "bg-ptit-soft text-ptit-deep" : toneOf(u.id),
        )}
      >
        {initials(u.hoTen)}
      </span>
      <span className="min-w-0">
        <b className={cn("block font-semibold text-ink", locked && "line-through decoration-ptit/55 decoration-2")}>
          {u.hoTen}
          {self && <span className="ml-1 font-hand text-base font-normal text-ptit">(Bạn)</span>}
        </b>
        <small className="block text-[12.5px] text-pencil [overflow-wrap:anywhere]">{u.email}</small>
      </span>
    </div>
  );
}

export function UsersPage() {
  const { user: me } = useAuth();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [trangThai, setTrangThai] = useState("all");
  const [vaiTro, setVaiTro] = useState("all");
  const [page, setPage] = useState(1);
  const [lockTarget, setLockTarget] = useState<AdminUser | null>(null);
  const [roleTarget, setRoleTarget] = useState<AdminUser | null>(null);
  const [newRole, setNewRole] = useState<Role>("USER");
  const dq = useDebounced(q.trim(), 350);

  const params = { q: dq || undefined, trangThai: trangThai === "all" ? undefined : trangThai, vaiTro: vaiTro === "all" ? undefined : vaiTro, page, pageSize: PAGE_SIZE };
  const { data, error, isLoading, isFetching, refetch } = useQuery({ queryKey: ["admin", "users", params], queryFn: () => adminApi.users(params), placeholderData: (p) => p });

  const done = (msg: string) => {
    void qc.invalidateQueries({ queryKey: ["admin"] });
    toast.success(msg);
    setLockTarget(null);
    setRoleTarget(null);
  };
  const status = useMutation({
    mutationFn: (u: AdminUser) => adminApi.setStatus(u.id, u.trangThai === "LOCKED" ? "ACTIVE" : "LOCKED"),
    onSuccess: (u) => done(u.trangThai === "LOCKED" ? "Đã khóa tài khoản" : "Đã mở khóa tài khoản"),
    onError: (e) => { toast.error(errorMessage(e)); setLockTarget(null); },
  });
  const role = useMutation({
    mutationFn: (v: { u: AdminUser; r: Role }) => adminApi.setRole(v.u.id, v.r),
    onSuccess: () => done("Đã đổi vai trò"),
    onError: (e) => { toast.error(errorMessage(e)); setRoleTarget(null); },
  });

  const selfHint = "Bạn không thể thao tác trên chính tài khoản của mình";
  const filtered = !!dq || trangThai !== "all" || vaiTro !== "all";

  const actions = (u: AdminUser, self: boolean) => {
    const locked = u.trangThai === "LOCKED";
    return (
      <div className="flex flex-wrap gap-1.5 lg:justify-end">
        <Tooltip>
          <TooltipTrigger asChild>
            <span tabIndex={self ? 0 : -1}>
              <Button
                size="sm"
                variant={locked || self || u.trangThai === "PENDING" ? "outline" : "destructive"}
                disabled={self || u.trangThai === "PENDING"}
                onClick={() => setLockTarget(u)}
              >
                {locked ? <Unlock /> : <Lock />} {locked ? "Mở khóa" : "Khóa"}
              </Button>
            </span>
          </TooltipTrigger>
          {(self || u.trangThai === "PENDING") && <TooltipContent>{self ? selfHint : "Tài khoản chưa xác thực email"}</TooltipContent>}
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <span tabIndex={self ? 0 : -1}>
              <Button size="sm" variant="ghost" disabled={self} onClick={() => { setRoleTarget(u); setNewRole(u.vaiTro === "ADMIN" ? "USER" : "ADMIN"); }}>
                Đổi vai trò
              </Button>
            </span>
          </TooltipTrigger>
          {self && <TooltipContent>{selfHint}</TooltipContent>}
        </Tooltip>
        <Button asChild size="sm" variant="ghost">
          <Link href={`/admin/logs?email=${encodeURIComponent(u.email)}`} aria-label={`Xem nhật ký của ${u.email}`} title="Xem nhật ký của người này">
            <ScrollText /> <span className="lg:sr-only">Xem nhật ký</span>
          </Link>
        </Button>
      </div>
    );
  };

  const offset = data ? (data.page - 1) * PAGE_SIZE : 0;

  return (
    <div>
      <AdminHeader crumb="Người dùng" title="Quản lý người dùng" description="Tìm kiếm, khóa/mở khóa tài khoản và phân quyền." />

      <LedgerBook label="Danh sách người dùng">
        <SectionTitle title="Sổ tài khoản" chip={`${PAGE_SIZE} dòng / trang · mới tạo trước`} />

        <div role="search" className="grid grid-cols-2 items-end gap-x-3.5 gap-y-3 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <div className="col-span-2 lg:col-span-1">
            <label htmlFor="admin-q" className="mb-1.5 block text-sm font-semibold text-ink-2">Tìm kiếm</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-pencil" aria-hidden />
              <Input id="admin-q" type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Tìm theo tên hoặc email…" className="pl-9" />
            </div>
          </div>
          <div className="min-w-0">
            <label htmlFor="admin-st" className="mb-1.5 block text-sm font-semibold text-ink-2">Lọc trạng thái</label>
            <Select value={trangThai} onValueChange={(v) => { setTrangThai(v); setPage(1); }}>
              <SelectTrigger id="admin-st" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Mọi trạng thái</SelectItem>
                <SelectItem value="ACTIVE">Hoạt động</SelectItem>
                <SelectItem value="PENDING">Chờ xác thực</SelectItem>
                <SelectItem value="LOCKED">Đã khóa</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="min-w-0">
            <label htmlFor="admin-vt" className="mb-1.5 block text-sm font-semibold text-ink-2">Lọc vai trò</label>
            <Select value={vaiTro} onValueChange={(v) => { setVaiTro(v); setPage(1); }}>
              <SelectTrigger id="admin-vt" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Mọi vai trò</SelectItem>
                <SelectItem value="USER">Người dùng</SelectItem>
                <SelectItem value="ADMIN">Quản trị viên</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="mt-3 mb-1 flex flex-wrap justify-between gap-2.5 text-[13px] text-pencil">
          <span>Kết quả tự cập nhật khi bạn gõ hoặc đổi bộ lọc.</span>
          {data && data.items.length > 0 && (
            <span>
              Đang hiện {data.items.length} / {data.totalCount.toLocaleString("vi-VN")} người dùng.
            </span>
          )}
        </div>

        {isLoading ? (
          <div role="status" aria-label="Đang tải">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="my-2 h-11 rounded" />
            ))}
          </div>
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : !data?.items.length ? (
          <EmptyState
            illustration="search"
            title="Không tìm thấy người dùng"
            description={filtered ? "Hãy thử thay đổi từ khóa hoặc bộ lọc." : "Chưa có tài khoản nào trong sổ."}
          />
        ) : (
          <div className={cn("transition-opacity", isFetching && "opacity-70")}>
            {/* màn rộng: bảng sổ kế toán */}
            <table className="mt-2 hidden w-full border-collapse text-sm lg:table" aria-label="Bảng người dùng">
              <thead>
                <tr className="border-y-2 border-ink font-hand text-[16.5px] text-ink-2 [&_th]:px-3 [&_th]:pb-2 [&_th]:pt-2.5 [&_th]:text-left [&_th]:font-normal">
                  <th className="w-[52px] border-r-4 border-double border-r-ptit/45 text-center!">STT</th>
                  <th>Người dùng</th>
                  <th>Vai trò</th>
                  <th>Trạng thái</th>
                  <th>Ngày tạo</th>
                  <th className="text-right!">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((u, i) => {
                  const self = u.id === me?.id;
                  return (
                    <tr key={u.id} className={cn("border-b border-dashed border-grid-strong hover:bg-paper-2/70 [&_td]:px-3 [&_td]:py-2.5 [&_td]:align-middle", self && "bg-star-soft/50")}>
                      <td className="border-r-4 border-double border-r-ptit/45 text-center font-hand text-base text-pencil">{offset + i + 1}</td>
                      <td>
                        <Who u={u} self={self} />
                        {self && <p className="mt-1.5 font-hand text-[15px] text-ptit">↳ đây là bạn – không tự khóa hay tự đổi vai trò được</p>}
                      </td>
                      <td><RoleChip role={u.vaiTro} /></td>
                      <td><StatusStamp status={u.trangThai} /></td>
                      <td className="whitespace-nowrap font-hand text-base text-ink-2">{formatDate(u.ngayTao)}</td>
                      <td>{actions(u, self)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* điện thoại: từng phiếu */}
            <ul className="mt-2 lg:hidden" aria-label="Danh sách người dùng">
              {data.items.map((u, i) => {
                const self = u.id === me?.id;
                return (
                  <li key={u.id} className={cn("relative border-b-[1.5px] border-dashed border-rule py-3", self && "bg-star-soft/50")}>
                    <span className="absolute right-0 top-2.5 font-hand text-base text-pencil">{offset + i + 1}</span>
                    <div className="pr-8"><Who u={u} self={self} /></div>
                    {self && <p className="mt-1.5 font-hand text-[15px] text-ptit">↳ đây là bạn – không tự khóa hay tự đổi vai trò được</p>}
                    <div className="mt-2 flex flex-wrap items-center gap-2.5">
                      <RoleChip role={u.vaiTro} />
                      <StatusStamp status={u.trangThai} />
                    </div>
                    <p className="mt-1 text-sm text-ink-2">
                      <span className="mr-1 font-hand text-[15px] text-pencil">Ngày tạo:</span>
                      <span className="font-hand text-base">{formatDate(u.ngayTao)}</span>
                    </p>
                    <div className="mt-2">{actions(u, self)}</div>
                  </li>
                );
              })}
            </ul>
            <Pagination page={data.page} totalPages={data.totalPages} total={data.totalCount} onPage={setPage} />
          </div>
        )}
      </LedgerBook>

      <div className="mt-9 grid items-start gap-6 md:grid-cols-2 xl:grid-cols-3">
        <NoteSticky tone="pink" title="🔐 Quyền riêng tư">
          Quản trị viên <b>không xem bữa ăn, ảnh hay hồ sơ</b> của người dùng – sổ này chỉ có tên, email, vai trò, trạng thái và ngày tạo.
        </NoteSticky>
        <NoteSticky tilt="1deg" title="Khóa thì sao?">
          Người bị khóa bị đăng xuất ngay trên mọi thiết bị. Mở khóa: nếu chưa xác thực email thì trở về <b>Chờ xác thực</b>, đồng thời xóa số lần đăng nhập sai.
        </NoteSticky>
        <NoteSticky tone="blue" tilt="-.8deg" title="Không tự khóa mình">
          Bạn không thể khóa hay đổi vai trò cho chính tài khoản của mình. Tài khoản chưa xác thực email thì chưa khóa được.
        </NoteSticky>
      </div>

      <AlertDialog open={!!lockTarget} onOpenChange={(o) => !o && setLockTarget(null)}>
        <AlertDialogContent>
          <span className={cn("tape", lockTarget?.trangThai === "LOCKED" ? "tape-green" : "tape-red")} aria-hidden />
          <AlertDialogHeader>
            <AlertDialogTitle className="h-card">{lockTarget?.trangThai === "LOCKED" ? "Mở khóa tài khoản?" : "Khóa tài khoản?"}</AlertDialogTitle>
            <AlertDialogDescription>
              <b className="text-ink">{lockTarget?.email}</b>{" "}
              {lockTarget?.trangThai === "LOCKED" ? "sẽ có thể đăng nhập trở lại." : "sẽ bị đăng xuất và không thể đăng nhập cho tới khi được mở khóa."}
            </AlertDialogDescription>
            <p className="serif-note text-[13.5px]">
              {lockTarget?.trangThai === "LOCKED"
                ? "Nếu email chưa xác thực, tài khoản sẽ về trạng thái Chờ xác thực."
                : "Thao tác này sẽ được ghi vào nhật ký hệ thống."}
            </p>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              className={lockTarget?.trangThai === "LOCKED" ? undefined : "bg-ptit text-white hover:bg-ptit/90 dark:text-[#2a0a10]"}
              onClick={(e) => { e.preventDefault(); if (lockTarget) status.mutate(lockTarget); }}
            >
              {status.isPending ? "Đang xử lý…" : "Xác nhận"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={!!roleTarget} onOpenChange={(o) => !o && setRoleTarget(null)}>
        <DialogContent>
          <span className="tape" aria-hidden />
          <DialogHeader>
            <DialogTitle className="h-card">Đổi vai trò</DialogTitle>
            <DialogDescription>{roleTarget?.hoTen} ({roleTarget?.email})</DialogDescription>
          </DialogHeader>
          <div>
            <label htmlFor="admin-new-role" className="mb-1.5 block text-sm font-semibold text-ink-2">Vai trò mới</label>
            <Select value={newRole} onValueChange={(v) => setNewRole(v as Role)}>
              <SelectTrigger id="admin-new-role" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="USER">Người dùng</SelectItem>
                <SelectItem value="ADMIN">Quản trị viên</SelectItem>
              </SelectContent>
            </Select>
            <p className="mt-1.5 text-xs text-pencil">
              Vai trò hiện tại: {roleTarget?.vaiTro === "ADMIN" ? "Quản trị viên" : "Người dùng"}.
            </p>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setRoleTarget(null)}>Hủy</Button>
            <Button disabled={role.isPending || newRole === roleTarget?.vaiTro} onClick={() => roleTarget && role.mutate({ u: roleTarget, r: newRole })}>
              {role.isPending ? "Đang lưu…" : "Lưu vai trò"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
