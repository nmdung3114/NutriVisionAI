"use client";

import { useId } from "react";
import { MACRO_COLORS } from "@/lib/meal";
import { cn } from "@/lib/utils";

export interface DonutSlice {
  name: string;
  value: number;
  color: string;
}

export function macroSlices(m: { chatDam: number; tinhBot: number; chatBeo: number }): DonutSlice[] {
  return [
    { name: "Đạm", value: m.chatDam, color: MACRO_COLORS.chatDam },
    { name: "Tinh bột", value: m.tinhBot, color: MACRO_COLORS.tinhBot },
    { name: "Béo", value: m.chatBeo, color: MACRO_COLORS.chatBeo },
  ];
}

const num = (v: number) => v.toLocaleString("vi-VN", { maximumFractionDigits: 1 });

/** Biểu đồ vòng kiểu vẽ tay bút dạ: vòng màu + hai nét mực trong/ngoài hơi rung. */
export function MacroDonut({
  slices,
  centerLabel,
  centerSub,
  height = 200,
  unit = "",
}: {
  slices: DonutSlice[];
  centerLabel?: string;
  centerSub?: string;
  height?: number;
  unit?: string;
}) {
  const fid = `rough-${useId().replace(/:/g, "")}`;
  const total = slices.reduce((s, x) => s + Math.max(x.value, 0), 0);
  const r = 64;
  const c = 2 * Math.PI * r;
  let offset = 0;
  const arcs = slices.map((s) => {
    const len = total > 0 ? (Math.max(s.value, 0) / total) * c : 0;
    const a = { ...s, len, offset };
    offset += len;
    return a;
  });
  const label =
    total > 0 ? `Tỷ lệ: ${slices.map((s) => `${s.name} ${num(s.value)}${unit}`).join(", ")}` : "Chưa có dữ liệu nhóm chất";

  return (
    <div className="relative mx-auto" style={{ width: height, height }} role="img" aria-label={label}>
      <svg viewBox="0 0 180 180" width={height} height={height} aria-hidden>
        <defs>
          <filter id={fid}>
            <feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="9" />
            <feDisplacementMap in="SourceGraphic" scale="3" />
          </filter>
        </defs>
        <g transform="rotate(-90 90 90)" fill="none" strokeWidth="22" filter={`url(#${fid})`}>
          {total > 0 ? (
            arcs.map((a) =>
              a.len > 0 ? (
                <circle key={a.name} cx="90" cy="90" r={r} stroke={a.color} strokeDasharray={`${a.len} ${c}`} strokeDashoffset={-a.offset}>
                  <title>{`${a.name}: ${num(a.value)}${unit}`}</title>
                </circle>
              ) : null,
            )
          ) : (
            <circle cx="90" cy="90" r={r} stroke="var(--track)" />
          )}
        </g>
        <g fill="none" stroke="var(--ink)" strokeWidth="1.4" filter={`url(#${fid})`}>
          <circle cx="90" cy="90" r="76" />
          <circle cx="90" cy="90" r="52" />
        </g>
      </svg>
      {(centerLabel || centerSub) && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          {centerLabel && <span className="font-hand text-[26px] leading-none tabular-nums">{centerLabel}</span>}
          {centerSub && <span className="mt-0.5 text-xs text-pencil">{centerSub}</span>}
        </div>
      )}
    </div>
  );
}

/**
 * Chú thích biểu đồ vòng. `layout="inline"` (mặc định) xếp ngang giữa;
 * `layout="list"` xếp dọc kiểu ghi chú vở, có thể kèm ghi chú nhỏ cho từng dòng.
 */
export function DonutLegend({
  slices,
  unit = "%",
  layout = "inline",
  notes,
  className,
}: {
  slices: DonutSlice[];
  unit?: string;
  layout?: "inline" | "list";
  notes?: (string | undefined)[];
  className?: string;
}) {
  if (layout === "list") {
    return (
      <ul className={cn("grid gap-3", className)}>
        {slices.map((s, i) => (
          <li key={s.name} className="grid grid-cols-[14px_1fr_auto] items-center gap-2.5 text-sm">
            <span className="size-3.5 rounded-[4px] border-[1.5px] border-ink" style={{ background: s.color }} />
            <span className="text-ink-2">
              {s.name}
              {notes?.[i] && <span className="ml-1 text-xs text-pencil">{notes[i]}</span>}
            </span>
            <b className="font-hand text-[19px] font-normal tabular-nums">
              {num(s.value)}
              {unit}
            </b>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className={cn("flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm", className)}>
      {slices.map((s) => (
        <li key={s.name} className="flex items-center gap-1.5">
          <span className="size-3 rounded-[3px] border-[1.5px] border-ink" style={{ background: s.color }} />
          <span className="text-pencil">{s.name}</span>
          <span className="font-hand text-base tabular-nums">
            {num(s.value)}
            {unit}
          </span>
        </li>
      ))}
    </ul>
  );
}
