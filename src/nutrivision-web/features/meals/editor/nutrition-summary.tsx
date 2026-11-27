"use client";

import { NumberTicker } from "@/components/shared/number-ticker";
import { calorieStatus, dailyMacroTargets, percentOf } from "@/lib/nutrition";
import { MACRO_COLORS } from "@/lib/meal";
import type { Nutrition } from "@/types/api";
import { NoteChip, PencilBar } from "../notebook-ui";

export function NutritionSummary({ total, target, missing = [] }: { total: Nutrition; target: number; missing?: string[] }) {
  const macro = dailyMacroTargets(target);
  const items = [
    { label: "Chất đạm", v: total.chatDam, pct: percentOf(total.chatDam, macro.chatDam), color: MACRO_COLORS.chatDam, note: "mục tiêu" },
    { label: "Tinh bột", v: total.tinhBot, pct: percentOf(total.tinhBot, macro.tinhBot), color: MACRO_COLORS.tinhBot, note: "mục tiêu" },
    { label: "Chất béo", v: total.chatBeo, pct: percentOf(total.chatBeo, macro.chatBeo), color: MACRO_COLORS.chatBeo, note: "mục tiêu" },
    { label: "Chất xơ", v: total.chatXo, pct: percentOf(total.chatXo, macro.chatXo), color: MACRO_COLORS.chatXo, note: `của ${macro.chatXo} g` },
  ];
  const caloPct = percentOf(total.calo, target);
  return (
    <section className="paper-card p-5" aria-label="Tổng dinh dưỡng tạm tính">
      <h2 className="h-card text-[19px]">Tổng dinh dưỡng tạm tính</h2>
      <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <NumberTicker value={total.calo} className="font-hand text-[50px] leading-none tabular-nums" />
        <span className="text-pencil">kcal</span>
        <NoteChip tone={calorieStatus(caloPct) === "Vuot" ? "bad" : "ok"} className="ml-auto self-center">
          {caloPct}% nhu cầu ngày
        </NoteChip>
      </div>
      <PencilBar value={caloPct} color={calorieStatus(caloPct) === "Vuot" ? "var(--ptit)" : undefined} className="mt-2" />
      <dl className="mt-4 grid grid-cols-2 gap-2.5">
        {items.map((i) => (
          <div key={i.label} className="rounded-[10px] border-[1.5px] border-dashed border-rule bg-sheet px-2.5 py-2">
            <dt className="flex items-center gap-1.5 text-[12.5px] text-ink-2">
              <span className="size-[9px] rounded-full" style={{ background: i.color }} />
              {i.label}
            </dt>
            <dd className="mt-0.5">
              <span className="block font-hand text-[22px] leading-tight tabular-nums">
                <NumberTicker value={i.v} digits={1} /> g
              </span>
              <span className="text-xs text-pencil">
                {i.pct}% {i.note}
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="serif-note mb-0 mt-3 text-xs">
        % so với nhu cầu cả ngày ({Math.round(target).toLocaleString("vi-VN")} kcal). Số liệu chính thức do máy chủ tính khi lưu.
        {missing.length > 0 && <> Chưa tính {missing.map((m) => `“${m}”`).join(", ")} vì thiếu dữ liệu.</>}
      </p>
    </section>
  );
}
