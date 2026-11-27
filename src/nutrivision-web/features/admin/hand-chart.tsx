"use client";

import { useId } from "react";
import { formatDayMonth } from "@/lib/date";
import { fmt } from "@/lib/meal";
import type { DayCount } from "@/types/api";

type Tone = "leaf" | "ptit" | "water";

const TONE: Record<Tone, { line: string; soft: string }> = {
  leaf: { line: "var(--leaf)", soft: "var(--leaf-soft)" },
  ptit: { line: "var(--ptit)", soft: "var(--ptit-soft)" },
  water: { line: "var(--water)", soft: "var(--water-soft)" },
};

const H = 230;
const TOP = 26;
const BASE = 186;

/** Trục Y "tròn số": bước 1/2/5 × 10^k, khoảng 5 vạch. */
function niceScale(max: number): { top: number; step: number } {
  if (max <= 0) return { top: 4, step: 1 };
  const raw = max / 5;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? 10 * pow;
  const s = Math.max(1, step);
  return { top: Math.ceil(max / s) * s, step: s };
}

/** Đường cong mượt qua các điểm (Catmull-Rom → Bézier), kẹp không vượt đáy/đỉnh. */
function smoothPath(pts: [number, number][]): string {
  if (!pts.length) return "";
  const clamp = (y: number) => Math.min(BASE, Math.max(TOP - 8, y));
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1: [number, number] = [p1[0] + (p2[0] - p0[0]) / 6, clamp(p1[1] + (p2[1] - p0[1]) / 6)];
    const c2: [number, number] = [p2[0] - (p3[0] - p1[0]) / 6, clamp(p2[1] - (p3[1] - p1[1]) / 6)];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

/**
 * Biểu đồ "vẽ tay" theo ngày (cột hoặc vùng) bằng SVG: nét mực run nhẹ, nền gạch chéo.
 * Ngày cuối (hôm nay) được tô nét đứt vì còn đang ghi.
 */
export function HandChart({
  data,
  kind,
  tone,
  unit,
  label,
  width = 500,
  showAverage = false,
}: {
  data: DayCount[];
  kind: "bar" | "area";
  tone: Tone;
  /** Đơn vị trong chú thích từng điểm, vd "bữa". */
  unit: string;
  /** Mô tả cho trình đọc màn hình. */
  label: string;
  width?: number;
  showAverage?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const n = data.length;
  const left = width > 700 ? 58 : 44;
  const right = width - 14;
  const values = data.map((d) => d.soLuong);
  const max = Math.max(0, ...values);
  const total = values.reduce((a, b) => a + b, 0);
  const { top, step } = niceScale(max);
  const y = (v: number) => BASE - (v / top) * (BASE - TOP);
  const slot = n ? (right - left) / n : 0;
  const x = (i: number) => (kind === "bar" ? left + slot * (i + 0.5) : n > 1 ? left + (i * (right - left)) / (n - 1) : (left + right) / 2);
  const c = TONE[tone];
  const ink = "var(--ink)";

  const ticks: number[] = [];
  for (let v = 0; v <= top + 1e-9; v += step) ticks.push(v);

  // nhãn trục X: mỗi 5 ngày + ngày cuối (bỏ nhãn quá sát ngày cuối)
  const xLabels: number[] = [];
  for (let i = 0; i < n; i += 5) if (n - 1 - i >= 3 || i === n - 1) xLabels.push(i);
  if (n && xLabels[xLabels.length - 1] !== n - 1) xLabels.push(n - 1);

  const prev = values.slice(0, -1);
  const avg = showAverage && prev.length ? prev.reduce((a, b) => a + b, 0) / prev.length : null;
  const peakIdx = max > 0 ? values.lastIndexOf(max) : -1;
  const pts = values.map((v, i) => [x(i), y(v)] as [number, number]);
  const line = kind === "area" ? smoothPath(pts) : "";
  const barW = Math.min(20, slot * 0.62);

  return (
    <svg viewBox={`0 -4 ${width} ${H + 4}`} role="img" aria-label={label} className="block h-auto w-full">
      <defs>
        <filter id={`w${uid}`} filterUnits="userSpaceOnUse" x="-10" y="-14" width={width + 20} height={H + 28}>
          <feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="2.5" />
        </filter>
        <pattern id={`h${uid}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="7" height="7" fill={kind === "bar" ? c.line : c.soft} fillOpacity={kind === "bar" ? 0.55 : 1} />
          <line x1="0" y1="0" x2="0" y2="7" stroke={c.line} strokeOpacity={kind === "bar" ? 0.9 : 0.3} strokeWidth="2.2" />
        </pattern>
      </defs>

      <g className="font-hand" fontSize="14" fill="var(--pencil)">
        {ticks.map((v, i) => (
          <g key={v}>
            <line x1={left} x2={right} y1={y(v)} y2={y(v)} stroke="var(--grid-strong)" strokeWidth="1" strokeDasharray={i ? "3 5" : undefined} />
            <text x={left - 8} y={y(v) + 5} textAnchor="end">
              {fmt(v)}
            </text>
          </g>
        ))}
        {xLabels.map((i) => (
          <text key={i} x={x(i)} y="212" textAnchor="middle" fill={i === n - 1 ? "var(--ptit)" : undefined}>
            {formatDayMonth(data[i].ngay)}
          </text>
        ))}
      </g>

      <line x1={left - 4} y1={BASE} x2={right + 6} y2={BASE} stroke={ink} strokeWidth="2" filter={`url(#w${uid})`} />
      <line x1={left} y1={TOP - 8} x2={left} y2={BASE + 3} stroke={ink} strokeWidth="1.6" filter={`url(#w${uid})`} />

      {kind === "bar" ? (
        <g filter={`url(#w${uid})`} stroke={ink} strokeWidth="1.3">
          {values.map((v, i) => {
            const today = i === n - 1;
            const h = Math.max(BASE - y(v), v > 0 ? 2 : 0);
            return (
              <rect
                key={data[i].ngay}
                x={x(i) - barW / 2}
                y={BASE - h}
                width={barW}
                height={h}
                rx="3"
                fill={today ? "var(--sheet)" : `url(#h${uid})`}
                strokeDasharray={today ? "4 3" : undefined}
              >
                <title>{`${formatDayMonth(data[i].ngay)}: ${fmt(v)} ${unit}`}</title>
              </rect>
            );
          })}
        </g>
      ) : (
        n > 0 && (
          <>
            <path d={`${line} L${x(n - 1)} ${BASE} L${x(0)} ${BASE} Z`} fill={`url(#h${uid})`} filter={`url(#w${uid})`} />
            <path d={line} fill="none" stroke={c.line} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" filter={`url(#w${uid})`} />
            <g fill="var(--sheet)" stroke={c.line} strokeWidth="2">
              {pts.map(([px, py], i) => (
                <circle key={data[i].ngay} cx={px} cy={py} r={i === peakIdx || i === n - 1 ? 4.5 : 2.6}>
                  <title>{`${formatDayMonth(data[i].ngay)}: ${fmt(values[i])} ${unit}`}</title>
                </circle>
              ))}
            </g>
          </>
        )
      )}

      {kind === "area" && peakIdx >= 0 && (
        <text
          x={Math.min(Math.max(x(peakIdx), left + 36), right - 36)}
          y={y(max) - 12}
          textAnchor="middle"
          className="font-hand"
          fontSize="14"
          fill={c.line}
        >
          cao nhất {fmt(max)}
        </text>
      )}

      {avg !== null && avg > 0 && (
        <>
          <path d={`M${left} ${y(avg)} L${right} ${y(avg)}`} stroke="var(--ptit)" strokeWidth="2" strokeDasharray="8 6" filter={`url(#w${uid})`} />
          <rect x={left + 6} y="0" width="170" height="22" rx="4" fill="var(--sheet)" />
          <text x={left + 10} y="16" className="font-hand" fontSize="15" fill="var(--ptit)">
            - - TB {fmt(avg, avg < 10 ? 1 : 0)} {unit}/ngày
          </text>
        </>
      )}

      {total === 0 && (
        <text x={(left + right) / 2} y={(TOP + BASE) / 2} textAnchor="middle" className="font-hand" fontSize="17" fill="var(--pencil)">
          chưa có số liệu trong {n} ngày này
        </text>
      )}
    </svg>
  );
}
