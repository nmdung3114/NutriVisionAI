"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { adminApi } from "@/lib/api/admin";
import { useLogTypes } from "@/hooks/use-api";
import { useDebounced } from "@/hooks/use-debounced";
import { formatDate, formatDateTime, toDateInput, todayStr, weekdayName, addDays } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { AdminLog } from "@/types/api";
import { AdminHeader, LedgerBook, NoteSticky, SectionTitle } from "./admin-chrome";
import { Pagination } from "./pagination";

/** Chỉ gửi khi đã gõ đủ dạng email (backend khớp đúng email, tối đa 256 ký tự). */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PAGE_SIZE = 30;

type Kind = "info" | "warn" | "ok" | "ai" | "phu" | "bad";

const KIND_CLS: Record<Kind, string> = {
  info: "bg-water-soft text-info border-water/30",
  warn: "bg-star-soft text-warn border-star/40",
  ok: "bg-leaf-soft text-leaf-deep border-leaf/30",
  ai: "bg-purple/15 text-violet border-purple/30",
  phu: "bg-paper-2 text-ink-2 border-rule font-semibold",
  bad: "bg-ptit-soft text-ptit-deep border-ptit/30",
};

const LEGEND: { kind: Kind; label: string }[] = [
  { kind: "info", label: "tài khoản" },
  { kind: "warn", label: "cảnh báo đăng nhập" },
  { kind: "ok", label: "bữa ăn" },
  { kind: "ai", label: "AI" },
  { kind: "phu", label: "hồ sơ · cân nặng" },
  { kind: "bad", label: "quản trị" },
];

/** Nhóm màu nhãn theo mã hành động (chỉ để dễ đọc, không đổi dữ liệu). */
function kindOf(code: string): Kind {
  if (code.startsWith("ADMIN")) return "bad";
  if (code === "DANG_NHAP_THAT_BAI" || code.startsWith("KHOA_TAM")) return "warn";
  if (code.includes("BUA_AN")) return "ok";
  if (code.endsWith("_AI")) return "ai";
  if (code.includes("HO_SO") || code.includes("CAN_NANG")) return "phu";
  return "info";
}

function Code({ code, className }: { code: string; className?: string }) {
  return (
    <span className={cn("inline-block rounded-md border px-2 py-[3px] font-mono text-[11.5px] tracking-[.2px] [overflow-wrap:anywhere]", KIND_CLS[kindOf(code)], className)}>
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
    <span className="font-hand text-[15.5px] text-pencil">⚙ Hệ thống</span>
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
      <AdminHeader crumb="Nhật ký hệ thống" title="Nhật ký hệ thống" description="Theo dõi các hành động quan trọng của người dùng và quản trị viên." />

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
            <Input id="log-from" type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} />
          </div>
          <div className="min-w-0">
            <label htmlFor="log-to" className="mb-1.5 block text-sm font-semibold text-ink-2">Đến ngày</label>
            <Input id="log-to" type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} />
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
              aria-describedby="log-email-hint"
              className="text-[13px]"
            />
            {emailInvalid ? (
              <p id="log-email-hint" className="mt-1 text-xs text-destructive">Nhập email đầy đủ, ví dụ ten@vidu.vn</p>
            ) : (
              <p id="log-email-hint" className="mt-1 text-xs text-pencil">Gồm thao tác của người đó và thao tác quản trị tác động lên tài khoản đó.</p>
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
            <div className="notebook punched relative mt-5 rounded-[4px] border-[1.5px] border-rule pb-3 pr-3 pt-1.5 sm:pr-[18px]">
              <span className="absolute -top-3.5 right-2 rounded-full border border-ptit/30 bg-ptit-soft px-2.5 py-0.5 text-xs font-semibold text-ptit-deep sm:right-[18px]">✎ chỉ đọc</span>

              {/* màn rộng: bảng */}
              <table className="hidden w-full border-collapse text-[13.8px] xl:table" aria-label="Bảng nhật ký hệ thống">
                <thead>
                  <tr className="border-b-2 border-ink font-hand text-base text-ink-2 [&_th]:px-2.5 [&_th]:pb-1.5 [&_th]:pt-2.5 [&_th]:text-left [&_th]:font-normal">
                    <th>Thời gian</th>
                    <th>Người thực hiện</th>
                    <th>
                      Hành động <span className="text-xs text-pencil">/ đối tượng</span>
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
                        <tr>
                          <td colSpan={5} className="px-2.5 pb-1 pt-4">
                            <span className="font-hand text-xl text-ptit">— {lb.main} —</span> {lb.note && <span className="serif-note text-sm">{lb.note}</span>}
                          </td>
                        </tr>
                        {g.items.map((l) => (
                          <tr key={l.id} className="align-top hover:bg-star-soft/55 [&_td]:px-2 [&_td]:py-[7px] [&_td]:leading-[1.45]">
                            <td className="whitespace-nowrap font-hand text-base text-ink">{formatDateTime(l.ngayTao)}</td>
                            <td className="min-w-[200px]"><Actor l={l} /></td>
                            <td>
                              <Code code={l.loaiHanhDong} />
                              <span className="mt-[3px] block text-[12.5px] text-pencil">↳ {l.bangTacDong ?? "–"}</span>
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
              <div className="xl:hidden">
                {groups.map((g) => {
                  const lb = dayLabel(g.day);
                  return (
                    <section key={g.day} aria-label={lb.main}>
                      <h3 className="pb-1 pt-4 font-hand text-xl font-normal text-ptit">
                        — {lb.main} — {lb.note && <span className="serif-note text-sm">{lb.note}</span>}
                      </h3>
                      <ul>
                        {g.items.map((l) => (
                          <li key={l.id} className="border-b-[1.5px] border-dashed border-grid-strong py-2 text-[13.8px] leading-[1.45] last:border-b-0">
                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                              <span className="font-hand text-base text-ink">{formatDateTime(l.ngayTao)}</span>
                              <Code code={l.loaiHanhDong} />
                              <span className="text-[12.5px] text-pencil">↳ {l.bangTacDong ?? "–"}</span>
                            </div>
                            <div className="mt-0.5">
                              <span className="mr-1 font-hand text-sm text-pencil">Người thực hiện:</span>
                              <Actor l={l} />
                            </div>
                            <div className="mt-0.5 [overflow-wrap:anywhere]">
                              <span className="mr-1 font-hand text-sm text-pencil">Chi tiết:</span>
                              <Detail text={l.chiTiet} />
                            </div>
                            {l.diaChiIP && (
                              <div className="mt-0.5">
                                <span className="mr-1 font-hand text-sm text-pencil">IP:</span>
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

            <div className="mt-3 flex flex-wrap items-center gap-2 text-[12.5px] text-pencil">
              <span>Màu nhãn:</span>
              {LEGEND.map((x) => (
                <span key={x.kind} className={cn("rounded-md border px-2 py-[3px] font-mono text-[11.5px]", KIND_CLS[x.kind])}>
                  {x.label}
                </span>
              ))}
            </div>
            <Pagination page={data.page} totalPages={data.totalPages} total={data.totalCount} onPage={setPage} />
          </div>
        )}
      </LedgerBook>

      <div className="mt-9 grid items-start gap-6 md:grid-cols-2 xl:grid-cols-3">
        <NoteSticky tone="pink" title="🔐 Quyền riêng tư">
          Sổ trực ghi <i>ai làm gì, lúc nào</i> để truy vết. Quản trị viên vẫn không mở được bữa ăn, ảnh hay hồ sơ của người dùng.
        </NoteSticky>
        <NoteSticky tilt="1deg" title="“Hệ thống” là ai?">
          Dòng không có người thực hiện (chưa đăng nhập, khóa tạm tự động…) được ghi là <b>Hệ thống</b>.
        </NoteSticky>
        <NoteSticky tone="blue" tilt="-.8deg" title="Chi tiết bị cắt?">
          Rê chuột lên dòng chữ nghiêng để xem đầy đủ.
        </NoteSticky>
      </div>
    </div>
  );
}
