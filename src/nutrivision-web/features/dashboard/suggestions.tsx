"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useSuggestions } from "@/hooks/use-api";
import { fmt } from "@/lib/meal";

/** Gợi ý món (từ backend: lịch sử 30 ngày + mục tiêu calo), viết như danh sách trong sổ. */
export function Suggestions() {
  const { data, isLoading, isError } = useSuggestions();
  return (
    <section className="paper-card p-5 sm:p-6" aria-label="Gợi ý món ăn">
      <h2 className="h-card">
        <span aria-hidden>🍲</span> Gợi ý cho bạn
      </h2>
      <p className="serif-note mb-3 mt-1 text-sm">dựa trên lịch sử 30 ngày và mục tiêu calo của bạn</p>
      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-14 rounded-xl" />
          ))}
        </div>
      ) : isError ? (
        <p className="text-sm text-muted-foreground">Chưa tải được gợi ý lúc này.</p>
      ) : !data?.length ? (
        <p className="text-sm text-muted-foreground">Hãy ghi nhận thêm bữa ăn để nhận gợi ý phù hợp.</p>
      ) : (
        <>
          <ol className="divide-y-[1.5px] divide-dashed divide-rule">
            {data.map((s, i) => (
              <li key={s.food.id} className="flex items-start gap-3 py-3">
                <span aria-hidden className="w-5 shrink-0 pt-0.5 font-hand text-lg leading-none text-ptit">
                  {i + 1}.
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-hand text-lg leading-tight text-ink">{s.food.tenThucPham}</p>
                  <p className="mt-0.5 text-xs text-pencil">{s.lyDo}</p>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-full border border-leaf/35 bg-leaf-soft px-2 py-0.5 text-xs font-semibold text-leaf-deep tabular-nums">
                  {fmt(s.food.caloTren100g)} kcal*
                </span>
              </li>
            ))}
          </ol>
          <p className="serif-note mt-2 text-xs">*tính trên 100 g</p>
        </>
      )}
    </section>
  );
}
