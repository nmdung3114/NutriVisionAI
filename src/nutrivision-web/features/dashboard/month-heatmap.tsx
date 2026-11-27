"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useCalendar } from "@/hooks/use-api";
import { fmt } from "@/lib/meal";
import { CALO_LOWER_PCT, CALO_UPPER_PCT } from "@/lib/nutrition";
import { cn } from "@/lib/utils";
import type { CalendarDay, DayState } from "@/types/api";

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

const CELL: Record<DayState | "none", { cls: string; label: string }> = {
  none: { cls: "border-rule bg-sheet text-ink-2", label: "Chưa ghi nhận" },
  Thieu: { cls: "border-star/50 bg-star-soft text-warn", label: `Thiếu (< ${CALO_LOWER_PCT}%)` },
  DatChuan: { cls: "border-leaf/35 bg-leaf-soft text-leaf-deep", label: `Đạt (${CALO_LOWER_PCT}–${CALO_UPPER_PCT}%)` },
  Vuot: { cls: "border-ptit/35 bg-ptit-soft text-ptit-deep", label: `Vượt (> ${CALO_UPPER_PCT}%)` },
};

function monthLabel(nam: number, thang: number) {
  return `Tháng ${thang} / ${nam}`;
}

/** Lịch nhiệt tháng: mỗi ô là một ngày, tô màu theo mức calo so với mục tiêu. Bấm ô → xem bữa ăn ngày đó. */
export function MonthHeatmap({ today }: { today: string }) {
  const [y0, m0] = today.split("-").map(Number);
  const [cursor, setCursor] = useState({ nam: y0, thang: m0 });
  const { data, isLoading, isFetching } = useCalendar(cursor.nam, cursor.thang);
  const isCurrent = cursor.nam === y0 && cursor.thang === m0;

  const shift = (delta: number) =>
    setCursor((c) => {
      const d = new Date(c.nam, c.thang - 1 + delta, 1);
      return { nam: d.getFullYear(), thang: d.getMonth() + 1 };
    });

  // Ô trống đầu tháng để ngày 1 rơi đúng thứ (tuần bắt đầu từ Thứ Hai).
  const lead = (new Date(cursor.nam, cursor.thang - 1, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(cursor.nam, cursor.thang, 0).getDate();
  const byDay = new Map((data?.ngay ?? []).map((d) => [d.ngay, d]));
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <section className="paper-card p-5 sm:p-6" aria-label="Lịch dinh dưỡng theo tháng">
      <div className="flex items-center gap-2">
        <h2 className="h-card min-w-0 flex-1">
          <span aria-hidden>🗓️</span> {monthLabel(cursor.nam, cursor.thang)}
        </h2>
        <Button variant="ghost" size="icon-sm" aria-label="Tháng trước" onClick={() => shift(-1)}>
          <ChevronLeft className="size-4" />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Tháng sau" onClick={() => shift(1)} disabled={isCurrent}>
          <ChevronRight className="size-4" />
        </Button>
      </div>
      <p className="mb-4 mt-1 text-sm text-ink-2">
        {data ? (
          <>
            <b className="text-ink">{data.soNgayDatChuan}</b> ngày đạt mục tiêu · {data.soNgayCoDuLieu} ngày có ghi
          </>
        ) : (
          "Đang tải…"
        )}
      </p>

      {isLoading ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : (
        <div className={cn("mx-auto max-w-md transition-opacity", isFetching && "opacity-60")}>
          <div className="mb-1.5 grid grid-cols-7 gap-1.5 text-center font-hand text-sm text-pencil">
            {WEEKDAYS.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: lead }).map((_, i) => (
              <span key={`lead-${i}`} aria-hidden />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const iso = `${cursor.nam}-${pad(cursor.thang)}-${pad(i + 1)}`;
              const d = byDay.get(iso);
              const future = !d; // API chỉ trả ngày đã qua
              return <DayCell key={iso} iso={iso} day={i + 1} data={d} future={future} isToday={iso === today} />;
            })}
          </div>
          <ul className="mt-4 flex flex-wrap gap-1.5 text-xs" aria-label="Chú thích">
            {(["DatChuan", "Thieu", "Vuot", "none"] as const).map((k) => (
              <li key={k} className={cn("rounded-full border px-2.5 py-0.5 font-semibold", CELL[k].cls)}>
                {CELL[k].label}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function DayCell({ iso, day, data, future, isToday }: { iso: string; day: number; data?: CalendarDay; future: boolean; isToday: boolean }) {
  const state = data?.trangThai ?? "none";
  const base = cn(
    "relative flex aspect-square items-center justify-center rounded-[9px] border text-[13px] font-semibold tabular-nums transition-transform outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
    isToday && "outline-solid outline-[2.5px] outline-offset-1 outline-ink",
  );
  if (future) return <span className={cn(base, "border-dashed border-rule text-pencil/50")}>{day}</span>;

  const desc = data?.trangThai
    ? `${fmt(data.calo)} / ${fmt(data.mucTieuCalo)} kcal (${data.phanTramMucTieu}%) · ${data.soBuaAn} bữa`
    : "Chưa ghi nhận bữa ăn";
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link href={`/meals?ngay=${iso}`} aria-label={`Ngày ${day}: ${desc}`} className={cn(base, CELL[state].cls, "hover:scale-110")}>
          {day}
          {state === "DatChuan" && (
            <span aria-hidden className="absolute right-0.5 top-0 text-[10px] leading-none text-leaf">
              ✓
            </span>
          )}
        </Link>
      </TooltipTrigger>
      <TooltipContent>
        <p className="font-bold">Ngày {iso.split("-").reverse().join("/")}</p>
        <p>{desc}</p>
      </TooltipContent>
    </Tooltip>
  );
}
