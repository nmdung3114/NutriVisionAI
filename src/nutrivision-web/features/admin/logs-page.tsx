"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatePicker } from "@/components/shared/date-picker";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { adminApi } from "@/lib/api/admin";
import { useLogTypes } from "@/hooks/use-api";
import { useDebounced } from "@/hooks/use-debounced";
import { formatDate, formatDateTime, toDateInput, todayStr, weekdayName, addDays } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { AdminLog } from "@/types/api";
import { AdminHeader, LedgerBook, SectionTitle } from "./admin-chrome";
import { Pagination } from "./pagination";

/** Chỉ gửi khi đã gõ đủ dạng email (backend khớp đúng email, tối đa 256 ký tự). */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PAGE_SIZE = 30;

function codeTone(code: string): string {
  if (code.startsWith("ADMIN")) return "border-ptit/25 bg-ptit-soft/70 text-ptit-deep";
  if (code === "DANG_NHAP_THAT_BAI" || code.startsWith("KHOA_TAM")) return "border-star/40 bg-star-soft text-warn";
  if (code.endsWith("_AI") || code.includes("BUA_AN")) return "border-leaf/25 bg-leaf-soft/70 text-leaf-deep";
  return "border-rule bg-paper-2 text-ink-2";
}

function Code({ code, className }: { code: string; className?: string }) {
  return (
    <span className={cn("inline-block rounded border px-2 py-0.5 font-mono text-[11.5px] [overflow-wrap:anywhere]", codeTone(code), className)}>
      {code}
    </span>
  );
}

const localDay = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : toDateInput(d);
};

function dayLabel(day: string): { main: string; note?: string } {
  const today = todayStr();
  const main = `${weekdayName(day)} · ${formatDate(day)}`;
  if (day === today) return { main, note: "hôm nay" };
  if (day === addDays(today, -1)) return { main, note: "hôm qua" };
  return { main };
}

function Actor({ l }: { l: AdminLog }) {
  return l.emailNguoiThucHien ? (
    <span className="text-[13px] text-ink-2 [overflow-wrap:anywhere]">{l.emailNguoiThucHien}</span>
  ) : (
    <span className="text-sm text-pencil">Hệ thống</span>
  );
}

function Detail({ text }: { text: string | null }) {
  return text ? (
    <span className="serif-note text-[13.5px]" title={text}>
      {text}
    </span>
  ) : (
    <span className="text-pencil">–</span>
  );
}

export function LogsPage() {
  const [loai, setLoai] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const search = useSearchParams();
  const [email, setEmail] = useState(() => search.get("email") ?? "");
  const [page, setPage] = useState(1);
  const types = useLogTypes();
  const demail = useDebounced(email.trim(), 400);
  const emailInvalid = !!demail && (!EMAIL.test(demail) || demail.length > 256);

  const params = { loai: loai === "all" ? undefined : loai, from: from || undefined, to: to || undefined, email: demail && !emailInvalid ? demail : undefined, page, pageSize: PAGE_SIZE };
  const { data, error, isLoading, isFetching, refetch } = useQuery({ queryKey: ["admin", "logs", params], queryFn: () => adminApi.logs(params), placeholderData: (p) => p });

  const activeFilters = [loai !== "all", !!from, !!to, !!params.email].filter(Boolean).length;

  // nhóm theo ngày (giờ địa phương), giữ nguyên thứ tự mới nhất trước
  const groups: { day: string; items: AdminLog[] }[] = [];
  for (const l of data?.items ?? []) {
    const day = localDay(l.ngayTao);
    const last = groups[groups.length - 1];
    if (last && last.day === day) last.items.push(l);
    else groups.push({ day, items: [l] });
  }

  return (
    <div>
      <AdminHeader crumb="Nhật ký hệ thống" title="Nhật ký hệ thống" />

      <LedgerBook label="Nhật ký hệ thống">
        <SectionTitle title="Bộ lọc sổ trực" chip={`${PAGE_SIZE} dòng / trang · mới nhất trước`} />
        <div role="search" className="grid grid-cols-2 items-start gap-x-3.5 gap-y-3 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,.8fr)_minmax(0,.8fr)_minmax(0,1.4fr)]">
          <div className="col-span-2 min-w-0 sm:col-span-1">
            <label htmlFor="log-loai" className="mb-1.5 block text-sm font-semibold text-ink-2">Loại hành động</label>
            <Select value={loai} onValueChange={(v) => { setLoai(v); setPage(1); }}>
              <SelectTrigger id="log-loai" className="w-full font-mono text-[13px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Mọi loại hành động</SelectItem>
                {(types.data ?? []).map((t) => <SelectItem key={t} value={t} className="font-mono text-[13px]">{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="min-w-0">
            <label htmlFor="log-from" className="mb-1.5 block text-sm font-semibold text-ink-2">Từ ngày</label>
            <DatePicker id="log-from" clearable max={to || todayStr()} value={from} onChange={(v) => { setFrom(v); setPage(1); }} />
          </div>
          <div className="min-w-0">
            <label htmlFor="log-to" className="mb-1.5 block text-sm font-semibold text-ink-2">Đến ngày</label>
            <DatePicker id="log-to" clearable min={from || undefined} max={todayStr()} value={to} onChange={(v) => { setTo(v); setPage(1); }} />
          </div>
          <div className="col-span-2 min-w-0 sm:col-span-1">
            <label htmlFor="log-email" className="mb-1.5 block text-sm font-semibold text-ink-2">Email người dùng</label>
            <Input
              id="log-email"
              type="email"
              inputMode="email"
              autoComplete="off"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setPage(1); }}
              placeholder="ten@vidu.vn"
              aria-invalid={emailInvalid}
              aria-describedby={emailInvalid ? "log-email-hint" : undefined}
              className="text-[13px]"
            />
            {emailInvalid && (
              <p id="log-email-hint" className="mt-1 text-xs text-destructive">Nhập email đầy đủ, ví dụ ten@vidu.vn</p>
            )}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap justify-between gap-2.5 text-[13px] text-pencil">
          <span>
            “Đến ngày” tính trọn cả ngày.
            {params.email && (
              <>
                {" "}Đang xem nhật ký liên quan tới <b className="text-ink-2 [overflow-wrap:anywhere]">{params.email}</b> ·{" "}
                <Link href="/admin/logs" onClick={() => setEmail("")} className="font-semibold text-ptit underline-offset-2 hover:underline">bỏ lọc</Link>
              </>
            )}
          </span>
          <span>{activeFilters ? `Đang bật ${activeFilters} bộ lọc.` : "Không có bộ lọc nào đang bật."}</span>
        </div>

        {isLoading ? (
          <div className="mt-4" role="status" aria-label="Đang tải">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="my-2 h-[30px] rounded" />
            ))}
          </div>
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} className="mt-4" />
        ) : !data?.items.length ? (
          <EmptyState illustration="search" title="Không có nhật ký phù hợp" description="Hãy thử nới rộng bộ lọc." />
        ) : (
          <div className={cn("transition-opacity", isFetching && "opacity-70")}>
            <div className="mt-4 overflow-x-auto rounded-lg border border-rule">
              {/* màn rộng: bảng */}
              <table className="hidden w-full border-collapse text-[13.5px] xl:table" aria-label="Bảng nhật ký hệ thống">
                <thead>
                  <tr className="border-b border-rule bg-paper-2/60 text-xs font-semibold uppercase tracking-wide text-pencil [&_th]:px-3 [&_th]:py-2.5 [&_th]:text-left">
                    <th>Thời gian</th>
                    <th>Người thực hiện</th>
                    <th>
                      Hành động <span className="font-normal normal-case">/ đối tượng</span>
                    </th>
                    <th>Chi tiết</th>
                    <th>IP</th>
                  </tr>
                </thead>
                <tbody>
                  {groups.map((g) => {
                    const lb = dayLabel(g.day);
                    return (
                      <Fragment key={g.day}>
                        <tr className="bg-paper-2/40">
                          <td colSpan={5} className="border-y border-rule px-3 py-1.5 text-xs font-semibold text-ink-2">
                            {lb.main} {lb.note && <span className="ml-1 font-normal text-pencil">({lb.note})</span>}
                          </td>
                        </tr>
                        {g.items.map((l) => (
                          <tr key={l.id} className="border-b border-rule/70 align-top hover:bg-paper-2/50 [&_td]:px-3 [&_td]:py-2 [&_td]:leading-[1.45]">
                            <td className="whitespace-nowrap text-xs tabular-nums text-ink-2">{formatDateTime(l.ngayTao)}</td>
                            <td className="min-w-[200px]"><Actor l={l} /></td>
                            <td>
                              <Code code={l.loaiHanhDong} />
                              <span className="mt-[3px] block text-xs text-pencil">↳ {l.bangTacDong ?? "–"}</span>
                            </td>
                            <td className="max-w-[300px]">
                              <span className="block truncate"><Detail text={l.chiTiet} /></span>
                            </td>
                            <td className="whitespace-nowrap font-mono text-xs text-pencil">{l.diaChiIP ?? "–"}</td>
                          </tr>
                        ))}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>

              {/* màn hẹp: từng dòng ghi */}
              <div className="divide-y divide-rule px-3 xl:hidden">
                {groups.map((g) => {
                  const lb = dayLabel(g.day);
                  return (
                    <section key={g.day} aria-label={lb.main} className="py-2">
                      <h3 className="py-1.5 text-xs font-semibold text-ink-2">
                        {lb.main} {lb.note && <span className="ml-1 font-normal text-pencil">({lb.note})</span>}
                      </h3>
                      <ul>
                        {g.items.map((l) => (
                          <li key={l.id} className="border-b border-rule/60 py-2 text-[13.5px] leading-[1.45] last:border-b-0">
                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                              <span className="text-xs tabular-nums text-pencil">{formatDateTime(l.ngayTao)}</span>
                              <Code code={l.loaiHanhDong} />
                              <span className="text-xs text-pencil">↳ {l.bangTacDong ?? "–"}</span>
                            </div>
                            <div className="mt-0.5">
                              <span className="mr-1 text-xs text-pencil">Người thực hiện:</span>
                              <Actor l={l} />
                            </div>
                            <div className="mt-0.5 [overflow-wrap:anywhere]">
                              <span className="mr-1 text-xs text-pencil">Chi tiết:</span>
                              <Detail text={l.chiTiet} />
                            </div>
                            {l.diaChiIP && (
                              <div className="mt-0.5">
                                <span className="mr-1 text-xs text-pencil">IP:</span>
                                <span className="font-mono text-xs text-pencil">{l.diaChiIP}</span>
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    </section>
                  );
                })}
              </div>
            </div>

            <Pagination page={data.page} totalPages={data.totalPages} total={data.totalCount} onPage={setPage} />
          </div>
        )}
      </LedgerBook>
    </div>
  );
}
