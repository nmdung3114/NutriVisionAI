"use client";

import { useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Polaroid } from "@/features/dashboard/polaroid";
import { useFrequentMeals } from "@/hooks/use-api";
import { fmt, mealTypeByHour, mealTypeEmoji, mealTypeLabel } from "@/lib/meal";
import { cn } from "@/lib/utils";
import type { LoaiBuaAn } from "@/types/api";
import { useRepeatMeal } from "./use-repeat-meal";

/**
 * Ghi nhanh từ các món hay ăn: một chạm để ghi lại món vào bữa hiện tại (theo giờ),
 * không cần chụp ảnh. Mỗi món là một ảnh polaroid (ảnh thật của bữa gốc). Ẩn khi người dùng chưa có món nào.
 */
export function QuickLog({ title = "Ghi nhanh món hay ăn", compact = false, loai }: { title?: string; compact?: boolean; loai?: LoaiBuaAn }) {
  const { data, isLoading } = useFrequentMeals();
  const repeat = useRepeatMeal();
  const [pending, setPending] = useState<string | null>(null);

  if (isLoading) return <Skeleton className="h-48 rounded-2xl" />;
  if (!data || data.length === 0) return null;
  const loaiNow = loai ?? mealTypeByHour(new Date().getHours());

  return (
    <section className="paper-card p-5 sm:p-6" aria-label={title}>
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="h-card">
          <span aria-hidden>⚡</span> {title}
        </h2>
        <p className="serif-note text-sm">
          một chạm là ghi vào {mealTypeEmoji(loaiNow)} {loai ? mealTypeLabel(loaiNow).toLowerCase() : "bữa hiện tại"}, không cần chụp ảnh
        </p>
      </div>
      <ul
        className={cn(
          "-mx-1 px-1 pt-2",
          compact
            ? "flex snap-x gap-5 overflow-x-auto pb-3"
            : "grid grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-3 lg:grid-cols-6",
        )}
      >
        {data.map((m, i) => {
          const busy = repeat.isPending && pending === m.mauBuaAnId;
          return (
            <li key={m.mauBuaAnId} className={cn(compact && "w-36 shrink-0 snap-start")}>
              <button
                type="button"
                className="group block w-full rounded-md text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-wait"
                aria-label={`Ăn lại ${m.tenMonAn} (${fmt(m.calo)} kcal, đã ăn ${m.soLan} lần)`}
                disabled={repeat.isPending}
                onClick={() => {
                  setPending(m.mauBuaAnId);
                  repeat.mutate({ id: m.mauBuaAnId, loaiBuaAn: loaiNow });
                }}
              >
                <Polaroid
                  src={m.hinhAnhUrl}
                  alt={m.tenMonAn}
                  caption={m.tenMonAn}
                  tilt={i % 2 ? "r" : "l"}
                  className="transition-transform group-hover:-translate-y-1 motion-reduce:transition-none"
                >
                  <span
                    aria-hidden
                    className="absolute -right-2 -top-2 z-[1] grid size-8 place-items-center rounded-full border-2 border-white bg-leaf text-white shadow-[0_2px_0_var(--leaf-deep)] dark:text-[#14200f]"
                  >
                    {busy ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" strokeWidth={3} />}
                  </span>
                </Polaroid>
                <p className="mt-2.5 text-center text-xs text-pencil tabular-nums">
                  {fmt(m.calo)} kcal · {m.soLan} lần
                </p>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
