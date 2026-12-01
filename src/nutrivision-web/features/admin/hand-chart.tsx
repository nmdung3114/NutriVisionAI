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
 * Biểu đồ theo ngày (cột hoặc vùng) bằng SVG phẳng, sạch sẽ.
 * Ngày cuối (hôm nay) hiển thị viền nét đứt vì dữ liệu còn tiếp tục cập nhật.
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
        <linearGradient id={`g${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c.line} stopOpacity="0.22" />
          <stop offset="100%" stopColor={c.line} stopOpacity="0.02" />
        </linearGradient>
      </defs>

      <g fontSize="11.5" fill="var(--pencil)" className="tabular-nums">
        {ticks.map((v, i) => (
          <g key={v}>
            <line x1={left} x2={right} y1={y(v)} y2={y(v)} stroke="var(--rule)" strokeWidth="1" strokeDasharray={i ? "3 4" : undefined} />
            <text x={left - 8} y={y(v) + 4} textAnchor="end">
              {fmt(v)}
            </text>
          </g>
        ))}
        {xLabels.map((i) => (
          <text key={i} x={x(i)} y="210" textAnchor="middle" fill={i === n - 1 ? "var(--ink)" : undefined} fontWeight={i === n - 1 ? 600 : 400}>
            {formatDayMonth(data[i].ngay)}
          </text>
        ))}
      </g>

      <line x1={left} y1={BASE} x2={right} y2={BASE} stroke="var(--rule)" strokeWidth="1.2" />

      {kind === "bar" ? (
        <g>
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
                fill={today ? c.soft : c.line}
                fillOpacity={today ? 1 : 0.82}
                stroke={today ? c.line : undefined}
                strokeWidth={today ? 1.5 : 0}
                strokeDasharray={today ? "3 2" : undefined}
              >
                <title>{`${formatDayMonth(data[i].ngay)}: ${fmt(v)} ${unit}`}</title>
              </rect>
            );
          })}
        </g>
      ) : (
        n > 0 && (
          <>
            <path d={`${line} L${x(n - 1)} ${BASE} L${x(0)} ${BASE} Z`} fill={`url(#g${uid})`} />
            <path d={line} fill="none" stroke={c.line} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <g fill="var(--sheet)" stroke={c.line} strokeWidth="1.8">
              {pts.map(([px, py], i) => (
                <circle key={data[i].ngay} cx={px} cy={py} r={i === peakIdx || i === n - 1 ? 4 : 2.5}>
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
          y={y(max) - 10}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight={600}
          fill={c.line}
        >
          Cao nhất {fmt(max)}
        </text>
      )}

      {avg !== null && avg > 0 && (
        <>
          <path d={`M${left} ${y(avg)} L${right} ${y(avg)}`} stroke="var(--ptit)" strokeWidth="1.5" strokeDasharray="6 4" />
          <rect x={left + 6} y="0" width="160" height="20" rx="4" fill="var(--sheet)" />
          <text x={left + 10} y="14" fontSize="11.5" fontWeight={600} fill="var(--ptit)">
            TB {fmt(avg, avg < 10 ? 1 : 0)} {unit}/ngày
          </text>
        </>
      )}

      {total === 0 && (
        <text x={(left + right) / 2} y={(TOP + BASE) / 2} textAnchor="middle" fontSize="13" fill="var(--pencil)">
          Chưa có số liệu trong {n} ngày này
        </text>
      )}
    </svg>
  );
}
