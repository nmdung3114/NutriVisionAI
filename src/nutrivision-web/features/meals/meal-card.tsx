"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useAnimationControls, useMotionValue, useTransform } from "framer-motion";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/shared/safe-image";
import { MACRO_COLORS, fmt, mealTheme } from "@/lib/meal";
import { AiChip } from "./notebook-ui";
import { MealTypeBadge } from "@/components/shared/meal-type-badge";
import { cn } from "@/lib/utils";
import { formatTime } from "@/lib/date";
import type { MealSummary } from "@/types/api";

function Chip({ label, value, unit, color }: { label: string; value: number; unit: string; color: string }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border bg-sheet px-2 py-0.5 text-[11.5px] font-medium tabular-nums sm:gap-1.5 sm:px-2.5 sm:text-xs" style={{ borderColor: `color-mix(in srgb, ${color} 45%, transparent)` }}>
      <span className="size-[7px] rounded-full" style={{ background: color }} />
      {label} {fmt(value, 1)} {unit}
    </span>
  );
}

const SWIPE_DELETE = -96;

/** Trên thiết bị cảm ứng: vuốt thẻ sang trái để xóa (mở hộp thoại xác nhận như nút Xóa). */
export function MealCard({ meal, onDelete, tilt }: { meal: MealSummary; onDelete?: (m: MealSummary) => void; tilt?: boolean }) {
  const [touch, setTouch] = useState(false);
  useEffect(() => setTouch(window.matchMedia("(pointer: coarse)").matches), []);
  const x = useMotionValue(0);
  const controls = useAnimationControls();
  const hint = useTransform(x, [0, SWIPE_DELETE], [0, 1]);
  const swipe = !!onDelete && touch;

  const card = <MealCardBody meal={meal} onDelete={onDelete} tilt={tilt} />;
  if (!swipe) return card;
  return (
    <div className="relative overflow-hidden">
      <motion.div aria-hidden style={{ opacity: hint }} className="absolute inset-0 flex items-center justify-end rounded-xl bg-ptit pr-6 text-white">
        <Trash2 className="size-6" />
      </motion.div>
      <motion.div
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: SWIPE_DELETE * 1.4, right: 0 }}
        dragElastic={0.1}
        style={{ x }}
        animate={controls}
        onDragEnd={() => {
          if (x.get() <= SWIPE_DELETE) onDelete?.(meal);
          void controls.start({ x: 0, transition: { type: "spring", stiffness: 400, damping: 32 } });
        }}
        className="relative touch-pan-y bg-sheet"
      >
        {card}
      </motion.div>
    </div>
  );
}

function MealCardBody({ meal, onDelete, tilt }: { meal: MealSummary; onDelete?: (m: MealSummary) => void; tilt?: boolean }) {
  const n = meal.tongDinhDuong;
  return (
    <article className="relative grid grid-cols-[54px_minmax(0,1fr)] items-center gap-x-2.5 gap-y-2 py-3.5 pl-3 sm:grid-cols-[76px_minmax(0,1fr)_auto] sm:gap-4 sm:pl-3.5">
      <span aria-hidden className={cn("absolute bottom-3.5 left-0 top-3.5 w-[5px] rounded", mealTheme(meal.loaiBuaAn).dot)} />
      <Link
        href={`/meals/${meal.id}`}
        className="polaroid block w-[54px] p-[3px] pb-[9px] sm:w-[76px] sm:p-1 sm:pb-3"
        style={{ transform: `rotate(${tilt ? 2.5 : -3}deg)` }}
        aria-label={`Xem chi tiết ${meal.tenMonAn}`}
      >
        <SafeImage src={meal.hinhAnhUrl} alt={meal.tenMonAn} className="aspect-square w-full rounded-[2px]" />
      </Link>
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-1.5">
          <MealTypeBadge loai={meal.loaiBuaAn} short className="tabular-nums" />
          <span className="text-xs font-semibold tabular-nums text-pencil">{formatTime(meal.thoiGianGhiNhan)}</span>
          {meal.taoTuAI && <AiChip />}
        </p>
        <h3 className="mb-1.5 mt-1 font-hand text-[19px] leading-tight sm:text-[21px]">
          <Link href={`/meals/${meal.id}`} className="decoration-ptit decoration-wavy underline-offset-4 hover:underline">
            {meal.tenMonAn}
          </Link>
        </h3>
        <div className="flex flex-wrap gap-1 sm:gap-1.5">
          <span className="inline-flex items-center whitespace-nowrap rounded-full border border-ink bg-ink px-2 py-0.5 text-[11.5px] font-bold tabular-nums text-sheet sm:px-2.5 sm:text-xs">{fmt(n.calo)} kcal</span>
          <Chip label="Đạm" value={n.chatDam} unit="g" color={MACRO_COLORS.chatDam} />
          <Chip label="Tinh bột" value={n.tinhBot} unit="g" color={MACRO_COLORS.tinhBot} />
          <Chip label="Béo" value={n.chatBeo} unit="g" color={MACRO_COLORS.chatBeo} />
        </div>
      </div>
      <div className="col-start-2 flex gap-1.5 sm:col-start-3">
        <Button asChild variant="secondary" size="icon" className="size-8 rounded-full sm:size-9" aria-label="Xem chi tiết">
          <Link href={`/meals/${meal.id}`}>
            <Eye className="size-4" />
          </Link>
        </Button>
        <Button asChild variant="secondary" size="icon" className="size-8 rounded-full sm:size-9" aria-label="Sửa bữa ăn">
          <Link href={`/meals/${meal.id}?edit=1`}>
            <Pencil className="size-4" />
          </Link>
        </Button>
        {onDelete && (
          <Button variant="secondary" size="icon" aria-label="Xóa bữa ăn" className="size-8 rounded-full hover:border-ptit/40 hover:bg-ptit-soft hover:text-ptit sm:size-9" onClick={() => onDelete(meal)}>
            <Trash2 className="size-4" />
          </Button>
        )}
      </div>
    </article>
  );
}
