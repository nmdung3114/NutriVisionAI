"use client";

import { useId, useState } from "react";
import { RoughFilter, niceTicks, useElementWidth } from "@/components/shared/sketch";
import { formatDate, formatDayMonth, todayStr } from "@/lib/date";
import { fmt } from "@/lib/meal";
import type { WeightEntry } from "@/types/api";

const H = 230;
const TOP = 18;
const BOTTOM = 190;

/** Biểu đồ cân nặng kiểu vẽ tay: đường bút xanh, vùng gạch chéo, điểm cuối chấm đỏ. */
export function WeightChart({ rows, days }: { rows: WeightEntry[]; days: number }) {
  const uid = useId().replace(/:/g, "");
  const [ref, W] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const values = rows.map((r) => r.canNang);
  const ticks = niceTicks(Math.floor(Math.min(...values) - 1), Math.ceil(Math.max(...values) + 1), 4);
  const lo = ticks[0];
  const hi = ticks[ticks.length - 1];
  const left = 38;
  const right = W - 14;
  const t0 = new Date(rows[0].ngay).getTime();
  const t1 = new Date(rows[rows.length - 1].ngay).getTime();
  const x = (s: string) => (t1 > t0 ? left + ((new Date(s).getTime() - t0) / (t1 - t0)) * (right - left) : (left + right) / 2);
  const y = (v: number) => BOTTOM - ((v - lo) / (hi - lo || 1)) * (BOTTOM - TOP);
  const pts = rows.map((r) => [x(r.ngay), y(r.canNang)] as const);
  const line = pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`).join(" ");
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)} ${BOTTOM} L${pts[0][0].toFixed(1)} ${BOTTOM} Z`;

  const first = rows[0];
  const last = rows[rows.length - 1];
  const dotEvery = Math.max(1, Math.ceil(rows.length / 16));
  const labelCount = Math.max(2, Math.min(6, Math.floor((right - left) / 80)));
  const labelIdx = Array.from(new Set(Array.from({ length: labelCount }, (_, i) => Math.round((i * (rows.length - 1)) / (labelCount - 1)))));

  const h = hover !== null ? rows[hover] : null;
  const aria = `Biểu đồ cân nặng ${days} ngày: từ ${fmt(first.canNang, 1)} kg (${formatDate(first.ngay)}) đến ${fmt(last.canNang, 1)} kg (${formatDate(last.ngay)})`;

  // vùng bắt chuột: mỗi điểm chiếm khoảng giữa hai điểm kề
  const hit = pts.map(([px], i) => {
    const a = i === 0 ? left : (pts[i - 1][0] + px) / 2;
    const b = i === pts.length - 1 ? right : (pts[i + 1][0] + px) / 2;
    return [a, Math.max(b - a, 1)] as const;
  });

  return (
    <div ref={ref} className="relative w-full" onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={aria} className="block max-w-full overflow-visible">
        <defs>
          <RoughFilter id={`${uid}-r`} seed={11} />
          <pattern id={`${uid}-h`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="7" height="7" fill="var(--leaf-soft)" />
            <line x1="0" y1="0" x2="0" y2="7" strokeWidth="2.5" style={{ stroke: "color-mix(in srgb, var(--leaf) 40%, var(--leaf-soft))" }} />
          </pattern>
        </defs>

        <g className="font-hand" fontSize="13" fill="var(--pencil)" textAnchor="end">
          {ticks.map((t) => (
            <text key={t} x={left - 6} y={y(t) + 4}>
              {fmt(t, 1)}
            </text>
          ))}
        </g>
        <g stroke="var(--grid-strong)" strokeDasharray="3 5">
          {ticks.slice(1).map((t) => (
            <line key={t} x1={left} y1={y(t)} x2={right} y2={y(t)} />
          ))}
        </g>

        <path d={area} fill={`url(#${uid}-h)`} opacity=".9" />
        <path d={line} fill="none" stroke="var(--leaf)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" filter={`url(#${uid}-r)`} />
        <g fill="var(--sheet)" stroke="var(--leaf-deep)" strokeWidth="2">
          {pts.slice(0, -1).map(([px, py], i) => (i % dotEvery === 0 || hover === i ? <circle key={rows[i].id} cx={px} cy={py} r={hover === i ? 5.5 : 4} /> : null))}
        </g>
        <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="6" fill="var(--ptit)" stroke="var(--sheet)" strokeWidth="2" />

        <text x={pts[0][0] + 8} y={Math.max(pts[0][1] - 10, 12)} className="font-hand" fontSize="14" fill="var(--leaf-deep)">
          {fmt(first.canNang, 1)} kg
        </text>
        <text
          x={pts[pts.length - 1][0] - 8}
          y={pts[pts.length - 1][1] > BOTTOM - 30 ? pts[pts.length - 1][1] - 12 : pts[pts.length - 1][1] + 24}
          textAnchor="end"
          className="font-hand"
          fontSize="15"
          fill="var(--ptit)"
        >
          {fmt(last.canNang, 1)} kg{last.ngay === todayStr() ? " · hôm nay" : ""}
        </text>

        <line x1={left} y1={BOTTOM} x2={right + 2} y2={BOTTOM} stroke="var(--ink)" strokeWidth="2" filter={`url(#${uid}-r)`} />
        <g className="font-hand" fontSize="13" fill="var(--pencil)">
          {labelIdx.map((i, k) => (
            <text key={rows[i].id} x={pts[i][0]} y={BOTTOM + 21} textAnchor={k === 0 ? "start" : k === labelIdx.length - 1 ? "end" : "middle"}>
              {formatDayMonth(rows[i].ngay)}
            </text>
          ))}
        </g>

        {hit.map(([a, w], i) => (
          <rect key={rows[i].id} x={a} y={TOP - 10} width={w} height={BOTTOM - TOP + 10} fill="transparent" onMouseEnter={() => setHover(i)}>
            <title>{`${formatDate(rows[i].ngay)}: ${fmt(rows[i].canNang, 1)} kg${rows[i].ghiChu ? ` – ${rows[i].ghiChu}` : ""}`}</title>
          </rect>
        ))}
      </svg>

      {h && hover !== null && (
        <div
          role="note"
          className="pointer-events-none absolute z-10 rounded-[10px] bg-ink px-3 py-2 text-xs leading-relaxed text-paper shadow-paper"
          style={{ left: Math.min(Math.max(pts[hover][0] - 75, 0), W - 160), top: Math.max(pts[hover][1] - 78, 0), width: 160 }}
        >
          <b className="font-hand text-[15px] font-normal">{formatDate(h.ngay)}</b>
          <br />
          {fmt(h.canNang, 1)} kg
          {h.ghiChu && (
            <>
              <br />
              <span className="opacity-80">{h.ghiChu}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
