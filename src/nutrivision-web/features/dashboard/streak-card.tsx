"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useStreak } from "@/hooks/use-api";
import { cn } from "@/lib/utils";
import type { Badge } from "@/types/api";

const TILT = [-12, 6, -4, 10, -8, 14, -2, 8, -10];

/** Chuỗi ngày ghi nhận liên tiếp + huy hiệu dạng con dấu (đạt thì in đậm màu, chưa đạt thì mờ kèm tiến độ). */
export function StreakCard() {
  const { data, isLoading } = useStreak();
  if (isLoading) return <Skeleton className="h-64 rounded-2xl" />;
  if (!data) return null;

  const earned = data.huyHieu.filter((b) => b.datDuoc).length;
  const atRisk = data.chuoiHienTai > 0 && !data.homNayDaGhi;

  return (
    <section className="paper-card p-5 sm:p-6" aria-label="Chuỗi ngày và huy hiệu">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="h-card">
          <span aria-hidden>🏅</span> Huy hiệu sưu tầm
        </h2>
        <span className="text-xs text-pencil">
          {earned} / {data.huyHieu.length} con dấu
        </span>
      </div>
      <p className="mt-1 text-sm text-ink-2">
        <span aria-hidden>🔥</span>{" "}
        {data.chuoiHienTai > 0 ? (
          <>
            Chuỗi <b className="font-hand text-lg font-normal text-ptit">{data.chuoiHienTai} ngày</b> liên tiếp
          </>
        ) : (
          "Bắt đầu chuỗi ngày mới"
        )}{" "}
        · kỷ lục {data.chuoiDaiNhat} ngày · {data.tongBuaAn} bữa đã ghi
      </p>

      {atRisk && (
        <div className="sticky-note sticky-pink mt-5 flex flex-wrap items-center gap-3 !py-3" style={{ transform: "rotate(-0.6deg)" }}>
          <span className="pin" aria-hidden />
          <span className="flex-1 font-medium">Hôm nay chưa ghi bữa nào, ghi ngay để giữ chuỗi 🔥</span>
          <Button asChild size="sm" variant="ptit">
            <Link href="/meals/new">Ghi ngay</Link>
          </Button>
        </div>
      )}

      <ul className="mt-5 grid grid-cols-3 justify-items-center gap-x-2 gap-y-4">
        {data.huyHieu.map((b, i) => (
          <BadgeStamp key={b.ma} badge={b} idx={i} />
        ))}
      </ul>
    </section>
  );
}

function BadgeStamp({ badge: b, idx }: { badge: Badge; idx: number }) {
  return (
    <li>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            tabIndex={0}
            aria-label={`${b.ten}: ${b.moTa}. ${b.datDuoc ? "Đã đạt" : `Tiến độ ${b.tienDo}/${b.mucTieu}`}`}
            className={cn(
              "stamp !size-[88px] !p-1.5 text-[11px] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_b]:!text-[13px] [&_b]:!tracking-normal [&_b]:leading-tight",
              idx % 2 && "stamp-green",
              !b.datDuoc && "opacity-35 grayscale",
            )}
            style={{ transform: `rotate(${TILT[idx % TILT.length]}deg)` }}
          >
            <span>
              <span aria-hidden className="text-base">
                {b.bieuTuong}
              </span>
              <b>{b.ten}</b>
              {b.datDuoc ? "đã đạt" : `${b.tienDo}/${b.mucTieu}`}
            </span>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="font-bold">{b.ten}</p>
          <p>{b.moTa}</p>
          <p>{b.datDuoc ? "✅ Đã đạt" : `Tiến độ ${b.tienDo}/${b.mucTieu}`}</p>
        </TooltipContent>
      </Tooltip>
    </li>
  );
}
