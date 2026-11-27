"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MealTypeBadge } from "@/components/shared/meal-type-badge";
import { MEAL_TYPES, fmt } from "@/lib/meal";
import { formatTime } from "@/lib/date";
import type { Dashboard, MealSummary } from "@/types/api";
import { Polaroid } from "./polaroid";

const LINE = "relative grid grid-cols-[56px_1fr] items-center gap-x-3 gap-y-2 border-b-[1.5px] border-dashed border-rule/80 py-3 last:border-b-0 sm:min-h-24 sm:grid-cols-[74px_1fr_auto] sm:gap-x-4";

function MealLine({ meal, idx }: { meal: MealSummary; idx: number }) {
  const n = meal.tongDinhDuong;
  return (
    <li className={LINE}>
      <Polaroid src={meal.hinhAnhUrl} alt={`Ảnh ${meal.tenMonAn}`} tilt={idx % 2 ? "r" : "l"} className="!p-1 !pb-3.5" />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <MealTypeBadge loai={meal.loaiBuaAn} className="bg-sheet/80" />
          <span className="text-xs font-semibold text-pencil tabular-nums">{formatTime(meal.thoiGianGhiNhan)}</span>
          {meal.taoTuAI && (
            <span className="rounded-full border-[1.5px] border-dashed border-ptit bg-sheet px-2 py-0.5 text-[11px] font-semibold text-ptit">AI nhận diện</span>
          )}
        </div>
        <h3 className="mt-1 truncate font-hand text-xl leading-tight text-ink">{meal.tenMonAn}</h3>
        <p className="text-sm text-pencil tabular-nums">
          <b className="text-ink-2">{fmt(n.calo)} kcal</b> · đạm {fmt(n.chatDam, 1)} g · tinh bột {fmt(n.tinhBot, 1)} g · béo {fmt(n.chatBeo, 1)} g
        </p>
      </div>
      <Button asChild size="sm" variant="ghost" className="col-start-2 justify-self-start sm:col-start-auto">
        <Link href={`/meals/${meal.id}`} aria-label={`Xem bữa ${meal.tenMonAn}`}>
          Xem
        </Link>
      </Button>
    </li>
  );
}

/** "Bữa ăn hôm nay" dạng trang vở ô li: mỗi dòng một bữa với ảnh polaroid thật, bữa chưa ghi có ô "+" vẽ nét đứt. */
export function TodayMeals({ data }: { data: Dashboard }) {
  let idx = 0;
  return (
    <section className="notebook punched paper-card py-5 pr-4 sm:pr-6" aria-label="Bữa ăn hôm nay">
      <span className="tape tape-left" aria-hidden />
      <div className="mb-1 flex items-center justify-between gap-3">
        <h2 className="h-card">Bữa ăn hôm nay</h2>
        <Link href={`/meals?ngay=${data.ngay}`} className="text-sm font-semibold text-leaf-deep hover:underline">
          Mở nhật ký →
        </Link>
      </div>
      <ul>
        {MEAL_TYPES.map((t) => {
          const meals = data.buaAnHomNay.filter((m) => m.loaiBuaAn === t.value);
          if (meals.length) return meals.map((m) => <MealLine key={m.id} meal={m} idx={idx++} />);
          return (
            <li key={t.value} className={LINE}>
              <Link
                href={`/meals/new?loai=${t.value}`}
                aria-label={`Ghi ${t.label.toLowerCase()}`}
                className="grid aspect-square w-full place-items-center rounded-xl border-2 border-dashed border-[var(--grid-strong)] bg-sheet/60 text-pencil transition-colors hover:border-leaf hover:text-leaf-deep"
              >
                <Plus className="size-6" />
              </Link>
              <div className="min-w-0">
                <MealTypeBadge loai={t.value} className="bg-sheet/80" />
                <h3 className="mt-1 font-hand text-xl leading-tight text-pencil">Chưa ghi gì…</h3>
              </div>
              <Button asChild size="sm" variant="default" className="col-start-2 justify-self-start sm:col-start-auto">
                <Link href={`/meals/new?loai=${t.value}`}>Ghi ngay</Link>
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
