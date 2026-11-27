"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { useInsights } from "@/hooks/use-api";
import { formatDayMonth } from "@/lib/date";
import { fmt } from "@/lib/meal";
import { cn } from "@/lib/utils";
import type { InsightKind } from "@/types/api";

const KIND: Record<InsightKind, { label: string; note: string }> = {
  CanhBao: { label: "Cần chú ý", note: "sticky-pink" },
  ThongTin: { label: "Lưu ý", note: "" },
  TichCuc: { label: "Làm tốt", note: "sticky-green" },
};
const TILT = [-1.2, 1.4, -0.6, 0.8];

/** Nhận xét tự động 7 ngày gần nhất (quy tắc ở backend), trình bày như giấy nhớ ghim trên bàn. */
export function WeeklyInsights() {
  const { data, isLoading } = useInsights();
  const reduce = useReducedMotion();
  if (isLoading) return <Skeleton className="h-40 rounded-2xl" />;
  if (!data) return null;

  return (
    <section aria-label="Lời nhắn tuần này">
      <h2 className="h-card">
        <span aria-hidden>📌</span> Lời nhắn tuần này{" "}
        <span className="serif-note mt-1 block text-sm sm:mt-0 sm:inline">
          ({formatDayMonth(data.tuNgay)} – {formatDayMonth(data.denNgay)}
          {data.soNgayCoDuLieu > 0 && <> · {data.soNgayCoDuLieu}/7 ngày có ghi · TB {fmt(data.caloTrungBinh)} kcal/ngày</>})
        </span>
      </h2>
      <ul className="mt-5 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {data.nhanXet.map((i, idx) => (
          <motion.li
            key={i.ma}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.06 }}
          >
            <article className={cn("sticky-note h-full", KIND[i.loai].note)} style={{ transform: `rotate(${TILT[idx % TILT.length]}deg)` }}>
              <span className="pin" aria-hidden />
              <h4>
                <span aria-hidden>{i.bieuTuong}</span> {i.tieuDe}
                <span className="sr-only"> ({KIND[i.loai].label})</span>
              </h4>
              <p className="text-ink-2">{i.noiDung}</p>
            </article>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
