"use client";

import { useId, useState } from "react";
import { RoughFilter, niceTicks, useElementWidth } from "@/components/shared/sketch";
import { formatDate, formatDayMonth, todayStr } from "@/lib/date";
import { fmt } from "@/lib/meal";
import { CALO_UPPER_PCT, isOverTarget } from "@/lib/nutrition";

export interface EnergyPoint {
  ngay: string;
  calo: number;
  mucTieuCalo: number;
}

const H = 240;
const TOP = 26;
const BOTTOM = 196;

/** Biểu đồ cột calo theo ngày kiểu vẽ tay: cột gạch chéo, vạch đỏ nét đứt = mục tiêu. */
export function EnergyChart({ data }: { data: EnergyPoint[] }) {
  const uid = useId().replace(/:/g, "");
  const [ref, W] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const today = todayStr();

  const target = data.length ? data[data.length - 1].mucTieuCalo : 0;
  const peak = Math.max(target, ...data.map((d) => d.calo), 1);
  const ticks = niceTicks(0, peak * 1.08, 3);
  const yMax = ticks[ticks.length - 1];
  const y = (v: number) => BOTTOM - (v / yMax) * (BOTTOM - TOP);

  const left = 44;
  const right = W - 8;
  const n = Math.max(data.length, 1);
  const slot = (right - left) / n;
  const bw = Math.min(52, slot * 0.68);
  const showValues = slot >= 44;
  const labelEvery = Math.max(1, Math.ceil(44 / slot));

  const over = (d: EnergyPoint) => isOverTarget(d.calo, d.mucTieuCalo);
  const fillOf = (d: EnergyPoint) => (over(d) ? `url(#${uid}-o)` : d.ngay === today ? `url(#${uid}-d)` : `url(#${uid}-g)`);

  const overDays = data.filter(over).length;
  const aria = `Biểu đồ calo ${data.length} ngày từ ${formatDate(data[0]?.ngay)} đến ${formatDate(data[data.length - 1]?.ngay)}, mục tiêu ${fmt(target)} kcal, ${overDays} ngày vượt trên ${CALO_UPPER_PCT}% mục tiêu`;

  const h = hover !== null ? data[hover] : null;
  const hx = hover !== null ? left + slot * hover + slot / 2 : 0;

  return (
    <div ref={ref} className="relative w-full" onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={aria} className="block max-w-full overflow-visible">
        <defs>
          <RoughFilter id={`${uid}-r`} />
          {[
            ["g", "var(--leaf-soft)", "color-mix(in srgb, var(--leaf) 55%, transparent)"],
            ["o", "color-mix(in srgb, var(--chart-2) 35%, var(--sheet))", "var(--chart-2)"],
            ["d", "var(--leaf)", "var(--leaf-deep)"],
          ].map(([k, bg, line]) => (
            <pattern key={k} id={`${uid}-${k}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="6" height="6" style={{ fill: bg }} />
              <line x1="0" y1="0" x2="0" y2="6" strokeWidth="2.5" style={{ stroke: line }} />
            </pattern>
          ))}
        </defs>

        <g className="font-hand" fontSize="13" fill="var(--pencil)" textAnchor="end">
          {ticks.map((t) => (
            <text key={t} x={left - 8} y={y(t) + 4}>
              {fmt(t)}
            </text>
          ))}
        </g>
        <g stroke="var(--rule)" strokeDasharray="3 5">
          {ticks.slice(1).map((t) => (
            <line key={t} x1={left} y1={y(t)} x2={right} y2={y(t)} />
          ))}
        </g>

        <g filter={`url(#${uid}-r)`} stroke="var(--ink)" strokeWidth={slot < 22 ? 1.1 : 1.6}>
          {data.map((d, i) => {
            const x = left + slot * i + (slot - bw) / 2;
            const top = y(d.calo);
            return d.calo > 0 ? (
              <rect key={d.ngay} x={x} y={top} width={bw} height={Math.max(BOTTOM - top, 1)} rx={Math.min(6, bw / 4)} fill={fillOf(d)} opacity={hover === null || hover === i ? 1 : 0.55} />
            ) : null;
          })}
        </g>

        {showValues && (
          <g className="font-hand" fontSize="13" textAnchor="middle">
            {data.map((d, i) =>
              d.calo > 0 ? (
                <text key={d.ngay} x={left + slot * i + slot / 2} y={y(d.calo) - 6} fill={over(d) ? "var(--ptit)" : "var(--ink-2)"}>
                  {fmt(d.calo)}
                </text>
              ) : null,
            )}
          </g>
        )}

        {target > 0 && (
          <>
            <path d={`M${left + 4} ${y(target)} L${right} ${y(target)}`} stroke="var(--ptit)" strokeWidth="2.2" strokeDasharray="9 6" filter={`url(#${uid}-r)`} />
            <text x={right - 2} y={y(target) - 7} textAnchor="end" className="font-hand" fontSize="14" fill="var(--ptit)">
              Mục tiêu {fmt(target)}
            </text>
          </>
        )}
        <line x1={left} y1={BOTTOM} x2={right + 2} y2={BOTTOM} stroke="var(--ink)" strokeWidth="2" filter={`url(#${uid}-r)`} />

        <g className="font-hand" fontSize="13" textAnchor="middle">
          {data.map((d, i) =>
            (data.length - 1 - i) % labelEvery === 0 ? (
              <text key={d.ngay} x={left + slot * i + slot / 2} y={BOTTOM + 20} fill={d.ngay === today ? "var(--leaf-deep)" : "var(--pencil)"}>
                {d.ngay === today && slot >= 40 ? "hôm nay" : formatDayMonth(d.ngay)}
              </text>
            ) : null,
          )}
        </g>

        {/* vùng bắt chuột cho từng ngày */}
        {data.map((d, i) => (
          <rect key={d.ngay} x={left + slot * i} y={TOP - 10} width={slot} height={BOTTOM - TOP + 10} fill="transparent" onMouseEnter={() => setHover(i)}>
            <title>{`${formatDate(d.ngay)}: ${fmt(d.calo)} / ${fmt(d.mucTieuCalo)} kcal`}</title>
          </rect>
        ))}
      </svg>

      {h && (
        <div
          role="note"
          className="pointer-events-none absolute top-0 z-10 rounded-[10px] bg-ink px-3 py-2 text-xs leading-relaxed text-paper shadow-paper"
          style={{ left: Math.min(Math.max(hx - 70, 0), W - 150), width: 150 }}
        >
          <b className="font-hand text-[15px] font-normal">{formatDate(h.ngay)}</b>
          <br />
          Đã nạp: {fmt(h.calo)} kcal
          <br />
          Mục tiêu: {fmt(h.mucTieuCalo)} kcal
        </div>
      )}
    </div>
  );
}
