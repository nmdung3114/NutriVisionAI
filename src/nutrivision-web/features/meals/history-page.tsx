"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MealTypeBadge } from "@/components/shared/meal-type-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { useMealHistory } from "@/hooks/use-api";
import { formatDate, formatDayMonth, lastNDays, relativeDayLabel, todayStr, weekdayName, weekdayShort } from "@/lib/date";
import { cn } from "@/lib/utils";
import { MEAL_TYPES, fmt } from "@/lib/meal";
import { CALO_UPPER_PCT, calorieStatus } from "@/lib/nutrition";
import type { LoaiBuaAn, MealSummary } from "@/types/api";
import { MealCard } from "./meal-card";
import { DeleteMealDialog } from "./delete-meal-dialog";
import { AiChip, NoteChip, NotebookHead, PencilBar } from "./notebook-ui";

const TAPES = ["tape-left", "tape-right tape-green", "", "tape-right tape-red"];

type Preset = "today" | "7" | "30" | "custom";
const PAGE_SIZE = 20;

export function HistoryPage() {
  // ?ngay=YYYY-MM-DD (từ lịch tháng) → mở sẵn đúng ngày đó
  const ngayParam = useSearchParams().get("ngay");
  const initialDay = ngayParam && /^\d{4}-\d{2}-\d{2}$/.test(ngayParam) ? ngayParam : null;
  const [preset, setPreset] = useState<Preset>(initialDay ? "custom" : "7");
  const [custom, setCustom] = useState(initialDay ? { from: initialDay, to: initialDay } : { from: lastNDays(7).from, to: todayStr() });
  const [loai, setLoai] = useState<LoaiBuaAn | "all">("all");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<MealSummary | null>(null);

  const range = useMemo(() => {
    if (preset === "today") return { from: todayStr(), to: todayStr() };
    if (preset === "7") return lastNDays(7);
    if (preset === "30") return lastNDays(30);
    return custom;
  }, [preset, custom]);
  const customInvalid = preset === "custom" && (!custom.from || !custom.to || custom.from > custom.to);

  const { data, error, isLoading, isFetching, refetch } = useMealHistory({
    from: range.from,
    to: range.to,
    loaiBuaAn: loai === "all" ? "" : loai,
    page,
    pageSize: PAGE_SIZE,
  });

  const groups = useMemo(() => {
    const map = new Map<string, MealSummary[]>();
    for (const m of data?.items ?? []) map.set(m.ngayAn, [...(map.get(m.ngayAn) ?? []), m]);
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [data]);

  const pageStats = useMemo(() => {
    const days = [...(data?.tongHopNgay ?? [])].sort((a, b) => a.ngay.localeCompare(b.ngay));
    const avg = days.length ? days.reduce((sum, d) => sum + d.tongCalo, 0) / days.length : 0;
    return { days, avg, over: days.filter((d) => calorieStatus(d.phanTram) === "Vuot").length };
  }, [data]);

  return (
    <div>
      <NotebookHead
        title="Nhật ký"
        highlight="ăn uống"
        note="Xem lại, chỉnh sửa hoặc xóa các bữa ăn đã ghi nhận – mỗi ngày là một trang vở."
        actions={
          <Button asChild variant="ptit" className="font-bold">
            <Link href="/meals/new">
              <Plus /> Thêm bữa ăn mới
            </Link>
          </Button>
        }
      />

      <section aria-label="Bộ lọc nhật ký" className="paper-card mb-6 flex flex-col gap-3 p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:p-4">
        <Tabs value={preset} onValueChange={(v) => { setPreset(v as Preset); setPage(1); }}>
          <TabsList className="w-full sm:w-auto [&>button]:px-1.5 [&>button]:text-[13px] sm:[&>button]:px-3 sm:[&>button]:text-sm">
            <TabsTrigger value="today">Hôm nay</TabsTrigger>
            <TabsTrigger value="7">7 ngày</TabsTrigger>
            <TabsTrigger value="30">30 ngày</TabsTrigger>
            <TabsTrigger value="custom">Tùy chọn</TabsTrigger>
          </TabsList>
        </Tabs>
        {preset === "custom" && (
          <div className="flex items-center gap-2">
            <Input type="date" aria-label="Từ ngày" max={todayStr()} value={custom.from} onChange={(e) => { setCustom((c) => ({ ...c, from: e.target.value })); setPage(1); }} className="h-9 min-w-0 flex-1 sm:w-40 sm:flex-none" />
            <span className="font-hand text-pencil">→</span>
            <Input type="date" aria-label="Đến ngày" max={todayStr()} value={custom.to} onChange={(e) => { setCustom((c) => ({ ...c, to: e.target.value })); setPage(1); }} className="h-9 min-w-0 flex-1 sm:w-40 sm:flex-none" />
          </div>
        )}
        <Select value={loai} onValueChange={(v) => { setLoai(v as LoaiBuaAn | "all"); setPage(1); }}>
          <SelectTrigger className="h-10 w-full sm:w-48" aria-label="Lọc theo loại bữa">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả loại bữa</SelectItem>
            {MEAL_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.emoji} {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {!customInvalid && (
          <span className="text-sm text-pencil sm:ml-auto">
            {range.from === range.to ? formatDate(range.from) : `${formatDayMonth(range.from)} – ${formatDate(range.to)}`}
            {data && (
              <>
                {" · "}
                <b className="tabular-nums text-ink">{fmt(data.totalCount)}</b> bữa ăn
              </>
            )}
          </span>
        )}
      </section>
      {customInvalid && <p role="alert" className="mb-4 text-sm font-medium text-destructive">Khoảng ngày không hợp lệ: ngày bắt đầu phải trước hoặc bằng ngày kết thúc.</p>}

      {isLoading ? (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-56 rounded-wobble" />
          ))}
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="Bạn chưa ghi nhận bữa ăn nào trong khoảng thời gian này"
          description="Hãy thử đổi bộ lọc hoặc thêm bữa ăn mới."
          action={
            <Button asChild>
              <Link href="/meals/new">+ Thêm bữa ăn ngay</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_290px]">
          <div className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}>
            {groups.map(([day, meals], gi) => {
              const t = data.tongHopNgay.find((x) => x.ngay === day);
              const pct = t?.phanTram ?? 0;
              const over = calorieStatus(pct) === "Vuot";
              const label = relativeDayLabel(day);
              const relative = label === "Hôm nay" || label === "Hôm qua";
              const count = t?.soBuaAn ?? meals.length;
              return (
                <section key={day} className="paper-card notebook punched relative mb-8 pb-2 pr-3 pt-6 sm:pr-5" aria-label={label}>
                  <span aria-hidden className={cn("tape", TAPES[gi % TAPES.length])} />
                  <span aria-hidden className="absolute right-5 top-2.5 hidden font-hand text-sm text-pencil sm:block">
                    trang {formatDayMonth(day)}
                  </span>
                  <div className="mb-1 grid gap-3 border-b-2 border-ink pb-2.5 sm:grid-cols-[minmax(0,1fr)_230px] sm:items-end">
                    <div className="min-w-0">
                      <h2 className="font-hand text-[23px] leading-tight sm:text-[27px]">{label}</h2>
                      <span className="serif-note text-sm">
                        {relative ? `${weekdayName(day)}, ${formatDate(day)} · ` : ""}
                        {count} bữa đã ghi
                      </span>
                    </div>
                    {t && (
                      <div className="grid gap-1.5">
                        <div className="flex justify-between text-[13.5px] tabular-nums">
                          <span>
                            <b>{fmt(t.tongCalo)}</b> / {fmt(t.mucTieuCalo)} kcal
                          </span>
                          <span className={cn("font-bold", over ? "text-ptit" : "text-leaf-deep")}>{Math.round(pct)}%</span>
                        </div>
                        <PencilBar value={pct} color={over ? "var(--ptit)" : undefined} label="Tiến độ calo trong ngày" />
                      </div>
                    )}
                  </div>
                  <div className="divide-y-[1.5px] divide-dashed divide-rule">
                    {meals.map((m, i) => (
                      <MealCard key={m.id} meal={m} onDelete={setToDelete} tilt={i % 2 === 1} />
                    ))}
                  </div>
                </section>
              );
            })}

            {data.totalPages > 1 && (
              <nav aria-label="Phân trang" className="mt-2 flex items-center justify-center gap-2 sm:gap-4">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  <ChevronLeft /> Trang trước
                </Button>
                <span className="font-hand text-[19px]">
                  Trang {data.page} / {data.totalPages}
                </span>
                <Button variant="outline" size="sm" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)}>
                  Trang sau <ChevronRight />
                </Button>
              </nav>
            )}
          </div>

          <aside aria-label="Ghi chú bên lề" className="grid gap-6 md:grid-cols-2 xl:sticky xl:top-20 xl:grid-cols-1">
            {pageStats.days.length > 0 && (
              <section className="paper-card p-5">
                <h2 className="h-card text-[19px]">📒 Các ngày trên trang này</h2>
                <div
                  className="mt-3 flex h-[90px] items-end gap-1.5"
                  role="img"
                  aria-label={`Calo ${pageStats.days.length} ngày trên trang này: ${pageStats.days.map((d) => `${formatDayMonth(d.ngay)} ${fmt(d.tongCalo)} kcal`).join(", ")}`}
                >
                  {pageStats.days.map((d) => (
                    <span
                      key={d.ngay}
                      title={`${formatDate(d.ngay)}: ${fmt(d.tongCalo)} kcal (${Math.round(d.phanTram)}%)`}
                      className={cn("pencil-fill block min-w-0 flex-1 rounded-t-[5px] rounded-b-[2px] border-[1.5px] border-ink", calorieStatus(d.phanTram) === "Vuot" ? "bg-orange" : "bg-leaf")}
                      style={{ height: `${Math.max(6, Math.min(d.phanTram, 120) / 1.2)}%` }}
                    />
                  ))}
                </div>
                {pageStats.days.length <= 10 ? (
                  <div className="mt-1 flex gap-1.5 text-center font-hand text-[13px] text-pencil">
                    {pageStats.days.map((d) => (
                      <span key={d.ngay} className="min-w-0 flex-1 truncate">
                        {weekdayShort(d.ngay)}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="mt-1 flex justify-between font-hand text-[13px] text-pencil">
                    <span>{formatDayMonth(pageStats.days[0].ngay)}</span>
                    <span>{formatDayMonth(pageStats.days[pageStats.days.length - 1].ngay)}</span>
                  </div>
                )}
                <p className="mt-3 text-sm">
                  <b className="tabular-nums">{fmt(data.items.length)}</b> bữa · TB <b className="tabular-nums">{fmt(pageStats.avg)}</b> kcal/ngày
                  {pageStats.over > 0 && <> · {pageStats.over} ngày vượt {CALO_UPPER_PCT}%</>}
                </p>
              </section>
            )}
            <section className="paper-card p-5">
              <h2 className="h-card text-[19px]">🖍️ Chú thích</h2>
              <div className="mt-2 grid gap-2 text-sm">
                <span className="flex flex-wrap gap-1.5">
                  {MEAL_TYPES.map((t) => (
                    <MealTypeBadge key={t.value} loai={t.value} short />
                  ))}
                </span>
                <span>
                  <AiChip /> bữa được tạo từ ảnh AI nhận diện
                </span>
                <span>
                  <NoteChip tone="ok">≤ {CALO_UPPER_PCT}%</NoteChip> thanh xanh · <NoteChip tone="bad">&gt; {CALO_UPPER_PCT}%</NoteChip> thanh đỏ
                </span>
              </div>
            </section>
            <article className="sticky-note sticky-pink md:col-span-2 xl:col-span-1">
              <span className="pin" />
              <h4>Trên điện thoại</h4>
              Vuốt một bữa ăn sang trái để xóa – nhanh hơn bấm thùng rác.
            </article>
          </aside>
        </div>
      )}

      <DeleteMealDialog meal={toDelete} onClose={() => setToDelete(null)} />
    </div>
  );
}
