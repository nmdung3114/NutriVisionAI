"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { NumberTicker } from "./number-ticker";

export interface Ring {
  key: string;
  label: string;
  value: number;
  target: number;
  color: string;
}

/**
 * Vòng tiến độ "vẽ tay" kiểu sổ tay: vòng ngoài dày (thường là calo), các vòng trong mảnh hơn.
 * Nét hơi run nhờ bộ lọc nhiễu SVG. Vòng vượt 100% chạy tiếp vòng thứ hai bằng nét đứt để vẫn thấy phần vượt.
 */
export function ActivityRings({ rings, size = 160, center }: { rings: Ring[]; size?: number; center?: { value: number; caption: string } }) {
  const reduce = useReducedMotion();
  const fid = `rough-${useId().replace(/:/g, "")}`;
  const outer = Math.round(size * 0.095);
  const inner = Math.max(4, Math.round(size * 0.035));
  const summary = rings.map((r) => `${r.label} ${pct(r)}%`).join(", ");

  let radius = size / 2 - outer / 2 - 2;
  const geo = rings.map((ring, i) => {
    const stroke = i === 0 ? outer : inner;
    if (i > 0) radius -= (i === 1 ? outer / 2 : inner) + inner / 2 + 6;
    return { ring, stroke, r: radius };
  });

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`Tiến độ hôm nay: ${summary}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90 overflow-visible" aria-hidden>
        <defs>
          <filter id={fid}>
            <feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="4" />
            <feDisplacementMap in="SourceGraphic" scale="3" />
          </filter>
        </defs>
        {geo.map(({ ring, stroke, r }, i) => {
          const c = 2 * Math.PI * r;
          const ratio = ring.target > 0 ? ring.value / ring.target : 0;
          const shown = Math.min(ratio, 2); // tối đa 2 vòng
          const firstLap = Math.min(shown, 1);
          const secondLap = Math.max(shown - 1, 0);
          return (
            <g key={ring.key}>
              <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--track)" strokeWidth={stroke} />
              {firstLap > 0 && (
                <motion.circle
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={ring.color}
                  strokeWidth={stroke}
                  strokeLinecap="round"
                  strokeDasharray={c}
                  filter={i === 0 ? `url(#${fid})` : undefined}
                  opacity={i === 0 ? 1 : 0.85}
                  initial={{ strokeDashoffset: c }}
                  animate={{ strokeDashoffset: c * (1 - firstLap) }}
                  transition={{ duration: reduce ? 0 : 1.1, delay: reduce ? 0 : i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                />
              )}
              {secondLap > 0 && (
                <motion.circle
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke="var(--ptit)"
                  strokeWidth={Math.max(3, stroke * 0.4)}
                  strokeLinecap="round"
                  strokeDasharray={`${c * secondLap} ${c}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : 1.1 }}
                />
              )}
            </g>
          );
        })}
      </svg>
      {center && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <NumberTicker value={center.value} className="font-hand text-4xl leading-none text-ink" />
          <span className="mt-1 text-xs text-muted-foreground">{center.caption}</span>
        </div>
      )}
    </div>
  );
}

export function pct(r: Ring): number {
  return r.target > 0 ? Math.round((r.value / r.target) * 100) : 0;
}
