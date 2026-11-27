"use client";

import { useEffect, useRef, useState } from "react";

/** Đo chiều rộng thật của phần tử để SVG vẽ đúng tỉ lệ pixel (chữ không bị co nhỏ trên điện thoại). */
export function useElementWidth<T extends HTMLElement>(fallback = 600) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setWidth(Math.max(Math.round(el.clientWidth), 240));
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Bộ lọc làm nét SVG hơi rung như vẽ tay. */
export function RoughFilter({ id, scale = 2.5, seed = 3 }: { id: string; scale?: number; seed?: number }) {
  return (
    // Vùng lọc theo hệ tọa độ SVG: nếu theo bbox thì đường thẳng ngang/dọc (bbox cao 0) sẽ biến mất.
    <filter id={id} filterUnits="userSpaceOnUse" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed={seed} />
      <feDisplacementMap in="SourceGraphic" scale={scale} />
    </filter>
  );
}

/** Mốc trục "đẹp" (1, 2, 5 × 10^n) từ min đến max, khoảng `count` mốc. */
export function niceTicks(min: number, max: number, count = 4): number[] {
  if (!(max > min)) return [min];
  const raw = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * mag >= raw) ?? 10) * mag;
  const start = Math.floor(min / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= max + step * 0.001; v += step) ticks.push(Math.round(v * 1000) / 1000);
  if (ticks[ticks.length - 1] < max) ticks.push(Math.round((start + ticks.length * step) * 1000) / 1000);
  return ticks;
}
