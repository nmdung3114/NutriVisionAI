"use client";

import { useId } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import { Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { RoughFilter } from "@/components/shared/sketch";
import { useWater, qk } from "@/hooks/use-api";
import { waterApi } from "@/lib/api/tracking";
import { errorMessage } from "@/lib/api/errors";
import { todayStr, weekdayShort } from "@/lib/date";
import { cn } from "@/lib/utils";

const PORTIONS = [
  { ml: 150, label: "Ly nhỏ", emoji: "🥛" },
  { ml: 250, label: "Cốc", emoji: "🥤" },
  { ml: 500, label: "Chai", emoji: "🍶" },
];

const GLASS = "M14 12h122l-14 176H28z";

/** Ly nước vẽ tay: mực nước + sóng chuyển động theo % mục tiêu. */
function Glass({ pct, className }: { pct: number; className?: string }) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const level = Math.min(Math.max(pct, 0), 100);
  const y = 184 - (level / 100) * 168; // vùng nước trong ly cao ~168
  const wave = "M0 6 Q 19 -2 38 6 T 76 6 T 114 6 T 152 6 T 190 6 T 228 6 V 220 H 0 Z";
  return (
    <svg viewBox="0 0 150 200" className={cn("shrink-0", className)} role="img" aria-label={`Đã uống ${Math.round(pct)}% mục tiêu`}>
      <defs>
        <clipPath id={`${uid}-c`}>
          <path d={GLASS} />
        </clipPath>
        <RoughFilter id={`${uid}-r`} scale={3} seed={5} />
      </defs>
      <g clipPath={`url(#${uid}-c)`}>
        <rect width="150" height="200" fill="var(--paper-2)" />
        {level > 0 && (
          <motion.g initial={false} animate={{ y }} transition={{ type: "spring", stiffness: 60, damping: 14 }}>
            <motion.path
              d={wave}
              style={{ fill: "color-mix(in srgb, var(--water) 60%, var(--sheet))" }}
              animate={reduce ? undefined : { x: [-76, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: "linear" }}
            />
            <motion.path
              d={wave}
              transform="translate(0 6)"
              fill="var(--water)"
              opacity={0.9}
              animate={reduce ? undefined : { x: [0, -76] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
            />
            <circle cx="52" cy="60" r="4" fill="#fff" opacity=".55" />
            <circle cx="92" cy="40" r="3" fill="#fff" opacity=".55" />
            <circle cx="74" cy="84" r="5" fill="#fff" opacity=".45" />
          </motion.g>
        )}
      </g>
      <path d={GLASS} fill="none" stroke="var(--ink)" strokeWidth="2.6" strokeLinejoin="round" filter={`url(#${uid}-r)`} />
      <path d="M30 26l-4 60" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}

const BAR_MAX = 116; // px, chiều cao tối đa của cột nước

/** Theo dõi nước uống trong ngày: cộng nhanh theo ly/cốc/chai, hoàn tác, 7 ngày gần nhất. */
export function WaterCard({ compact = false }: { compact?: boolean }) {
  const { data, isLoading } = useWater();
  const qc = useQueryClient();
  const add = useMutation({
    mutationFn: (ml: number) => waterApi.add(ml),
    onSuccess: (s, ml) => {
      const reached = data && data.luongMl < data.mucTieuMl && s.luongMl >= s.mucTieuMl;
      qc.setQueryData(qk.water, s);
      if (reached) toast.success("Tuyệt vời! Bạn đã uống đủ nước hôm nay 💧");
      else if (ml > 0) toast.success(`+${ml} ml nước`, { action: { label: "Hoàn tác", onClick: () => add.mutate(-ml) } });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  if (isLoading) return <Skeleton className={cn("rounded-2xl", compact ? "h-56" : "h-72")} />;
  if (!data) return null;
  const maxDay = Math.max(data.mucTieuMl, ...data.bayNgay.map((d) => d.luongMl));
  const today = todayStr();
  const left = data.mucTieuMl - data.luongMl;

  const amount = (
    <div className={cn("min-w-0", !compact && "max-sm:text-center")}>
      <p className={cn("font-hand leading-none tabular-nums", compact ? "text-[38px]" : "text-[50px]")}>
        {data.luongMl.toLocaleString("vi-VN")}
        <small className="font-sans text-base text-pencil"> / {data.mucTieuMl.toLocaleString("vi-VN")} ml</small>
      </p>
      <p className="mt-1.5 text-sm text-ink-2">
        {left <= 0 ? (
          "Đã đạt mục tiêu hôm nay 🎉"
        ) : (
          <>
            Còn <b>{left.toLocaleString("vi-VN")} ml</b> · ≈ {Math.ceil(left / 250)} cốc
          </>
        )}
      </p>
      <div className={cn("mt-3.5 flex flex-wrap gap-2.5", !compact && "max-sm:justify-center")}>
        {PORTIONS.map((p) => (
          <Button key={p.ml} variant="outline" size="sm" disabled={add.isPending} onClick={() => add.mutate(p.ml)} aria-label={`Thêm ${p.label} ${p.ml} ml`}>
            <span aria-hidden>{p.emoji}</span> +{p.ml}
          </Button>
        ))}
        <Button variant="ghost" size="sm" disabled={add.isPending || data.luongMl === 0} onClick={() => add.mutate(-250)} aria-label="Bớt 250 ml">
          <Minus /> 250
        </Button>
      </div>
      {!compact && <p className="mt-1.5 text-xs text-pencil">Ly nhỏ 150 ml · cốc 250 ml · chai 500 ml.</p>}
    </div>
  );

  return (
    <section className="paper-card relative p-5 sm:p-6" aria-label="Nước uống hôm nay">
      <span className="tape tape-left" aria-hidden />
      <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="h-card">💧 Nước uống hôm nay</h2>
        <span className="text-sm text-pencil">Mục tiêu {data.mucTieuMl.toLocaleString("vi-VN")} ml (≈ 35 ml/kg cân nặng)</span>
      </div>

      {compact ? (
        <div className="flex items-center gap-5">
          <Glass pct={data.phanTram} className="h-32 w-24" />
          {amount}
        </div>
      ) : (
        <div className="grid items-center gap-7 max-sm:justify-items-center sm:grid-cols-[130px_minmax(0,1fr)] xl:grid-cols-[150px_minmax(0,1fr)_minmax(0,1.1fr)]">
          <Glass pct={data.phanTram} className="h-[174px] w-[130px] xl:h-[200px] xl:w-[150px]" />
          {amount}
          <div className="w-full border-t-2 border-dashed border-rule pt-4 sm:col-span-2 xl:col-span-1 xl:border-l-2 xl:border-t-0 xl:pl-7 xl:pt-0">
            <h3 className="font-hand text-[19px]">
              7 ngày gần nhất · <span className="marker">{data.soNgayDatMucTieu7Ngay}/7 ngày đạt</span>
            </h3>
            <div className="relative mt-3">
              <ul className="grid grid-cols-7 items-end gap-1.5 sm:gap-2.5" style={{ height: BAR_MAX + 22 }} aria-label="Lượng nước 7 ngày">
                {data.bayNgay.map((d) => {
                  const h = maxDay > 0 ? (d.luongMl / maxDay) * BAR_MAX : 0;
                  const ok = d.luongMl >= data.mucTieuMl;
                  const isToday = d.ngay === today;
                  return (
                    <li key={d.ngay} className="flex flex-col items-stretch justify-end text-center" title={`${d.luongMl.toLocaleString("vi-VN")} ml`}>
                      <span className="sr-only">{`${weekdayShort(d.ngay)}: ${d.luongMl.toLocaleString("vi-VN")} ml${ok ? ", đạt" : ""}`}</span>
                      <i aria-hidden className="font-hand text-[13px] not-italic text-ink-2">
                        {d.luongMl > 0 ? (d.luongMl / 1000).toLocaleString("vi-VN", { maximumFractionDigits: 2 }) + "L" : ""}
                      </i>
                      <span
                        aria-hidden
                        className={cn("block rounded-[8px_8px_3px_3px] border-[1.6px] border-ink", isToday && "outline-[2.5px] outline-offset-2 outline-star [outline-style:solid]")}
                        style={{
                          height: Math.max(h, 3),
                          background: ok
                            ? "repeating-linear-gradient(-45deg, var(--water) 0 4px, color-mix(in srgb, var(--water) 72%, var(--ink)) 4px 8px)"
                            : "repeating-linear-gradient(-45deg, var(--water-soft) 0 4px, color-mix(in srgb, var(--water) 35%, var(--water-soft)) 4px 8px)",
                        }}
                      />
                    </li>
                  );
                })}
              </ul>
              {data.mucTieuMl > 0 && (
                <div aria-hidden className="pointer-events-none absolute -inset-x-1.5 border-t-2 border-dashed border-water" style={{ bottom: (data.mucTieuMl / maxDay) * BAR_MAX }}>
                  <b className="absolute -top-5 right-0 font-hand text-[13px] font-normal text-water">mục tiêu</b>
                </div>
              )}
            </div>
            <ul className="mt-1 grid grid-cols-7 gap-1.5 text-center sm:gap-2.5" aria-hidden>
              {data.bayNgay.map((d) => (
                <li key={d.ngay} className={cn("font-hand text-sm", d.ngay === today ? "font-bold text-ink" : "text-pencil")}>
                  {weekdayShort(d.ngay)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
