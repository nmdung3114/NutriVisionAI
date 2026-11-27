"use client";

import { useId } from "react";
import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatDayMonth, todayStr, weekdayShort } from "@/lib/date";
import { fmt } from "@/lib/meal";
import { isOverTarget } from "@/lib/nutrition";

export interface DayPoint {
  ngay: string;
  calo: number;
  mucTieuCalo: number;
}

type Row = DayPoint & { label: string; full: string };

/**
 * Biểu đồ cột calo theo ngày kiểu "vẽ tay" (dùng cho dashboard & báo cáo):
 * cột tô gạch bút chì xanh, vượt mục tiêu > 110% tô đỏ cam, hôm nay (chưa xong) là cột nét đứt;
 * vạch đỏ PTIT nét đứt là mục tiêu.
 */
export function CalorieBarChart({ data, height = 260 }: { data: DayPoint[]; height?: number }) {
  const uid = useId().replace(/:/g, "");
  const ids = { ok: `hatch-ok-${uid}`, over: `hatch-over-${uid}`, rough: `rough-${uid}` };
  const target = data.length ? data[data.length - 1].mucTieuCalo : 0;
  const today = todayStr();
  const sparse = data.length > 14;
  const rows: Row[] = data.map((d) => ({
    ...d,
    label: data.length <= 7 ? weekdayShort(d.ngay) : formatDayMonth(d.ngay),
    full: `${d.ngay === today ? "Hôm nay" : weekdayShort(d.ngay)} · ${formatDayMonth(d.ngay)}`,
  }));
  const over = rows.filter((r) => isOverTarget(r.calo, r.mucTieuCalo)).length;
  const withData = rows.filter((r) => r.calo > 0).length;

  return (
    <div
      style={{ height }}
      className="w-full [&_.recharts-cartesian-axis-tick_text]:font-hand [&_.recharts-reference-line_text]:font-hand"
      role="img"
      aria-label={`Biểu đồ calo ${rows.length} ngày so với mục tiêu ${fmt(target)} kcal: ${withData} ngày có ghi nhận, ${over} ngày vượt mục tiêu`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 22, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <filter id={ids.rough}>
              <feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="7" />
              <feDisplacementMap in="SourceGraphic" scale="2.5" />
            </filter>
            <pattern id={ids.ok} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="6" height="6" fill="var(--leaf)" opacity=".55" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="var(--leaf)" strokeWidth="2.5" />
            </pattern>
            <pattern id={ids.over} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="6" height="6" fill="var(--ptit)" opacity=".35" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="#e8743b" strokeWidth="2.5" />
            </pattern>
          </defs>
          <CartesianGrid strokeDasharray="2 6" vertical={false} stroke="var(--rule)" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={{ stroke: "var(--ink)", strokeWidth: 2 }}
            tick={{ fill: "var(--pencil)", fontSize: 15 }}
            interval={sparse ? "preserveStartEnd" : 0}
            minTickGap={sparse ? 16 : 0}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--pencil)", fontSize: 13 }}
            tickFormatter={(v: number) => fmt(v)}
            width={52}
            domain={[0, (max: number) => Math.ceil(Math.max(max, target * 1.15, 100) / 100) * 100]}
          />
          <Tooltip
            cursor={{ fill: "var(--paper-2)", opacity: 0.7 }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as Row;
              return (
                <div className="rounded-wobble border-[1.5px] border-rule bg-sheet px-3 py-2 text-xs shadow-paper">
                  <p className="font-hand text-base">{p.full}</p>
                  <p>
                    Đã nạp: <b>{fmt(p.calo)} kcal</b>
                  </p>
                  <p className="text-muted-foreground">Mục tiêu: {fmt(p.mucTieuCalo)} kcal</p>
                </div>
              );
            }}
          />
          {target > 0 && (
            <ReferenceLine
              y={target}
              stroke="var(--ptit)"
              strokeDasharray="9 6"
              strokeWidth={2.2}
              label={{ value: `${fmt(target)} kcal`, position: "insideTopRight", fill: "var(--ptit)", fontSize: 15, dy: -18 }}
            />
          )}
          <Bar
            dataKey="calo"
            maxBarSize={44}
            isAnimationActive={false}
            shape={(props: unknown) => {
              const { x, y, width, height: h, payload } = props as { x: number; y: number; width: number; height: number; payload: Row };
              if (!h || h <= 0) return <g />;
              const isOver = isOverTarget(payload.calo, payload.mucTieuCalo);
              const isToday = payload.ngay === today;
              return (
                <rect
                  x={x}
                  y={y}
                  width={width}
                  height={h}
                  rx={Math.min(6, width / 4)}
                  fill={isToday && !isOver ? "var(--sheet)" : `url(#${isOver ? ids.over : ids.ok})`}
                  stroke="var(--ink)"
                  strokeWidth={1.6}
                  strokeDasharray={isToday && !isOver ? "5 4" : undefined}
                  filter={`url(#${ids.rough})`}
                />
              );
            }}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
