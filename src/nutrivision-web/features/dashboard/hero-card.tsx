"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { STATE_META } from "@/components/shared/day-state";
import { ActivityRings, type Ring } from "@/components/shared/activity-rings";
import { useStreak } from "@/hooks/use-api";
import { useAuth } from "@/providers/auth-provider";
import { greetingByHour, parseDateOnly, weekdayName } from "@/lib/date";
import { MACRO_COLORS, fmt, mealTypeByHour, mealTypeLabel } from "@/lib/meal";
import { cn } from "@/lib/utils";
import type { Dashboard } from "@/types/api";

/** Giờ hiện tại chỉ tính phía client (sau khi mount) để không lệch hydrate. */
function useClientHour(): number | null {
  const [hour, setHour] = useState<number | null>(null);
  useEffect(() => setHour(new Date().getHours()), []);
  return hour;
}

function longDate(iso: string) {
  const d = parseDateOnly(iso);
  return `${weekdayName(iso)}, ${d.getDate()} tháng ${d.getMonth() + 1}`;
}

function cheer(data: Dashboard): string {
  const h = data.homNay;
  if (h.soBuaAn === 0) return "Hôm nay chưa ghi bữa nào – chụp bữa đầu tiên nhé!";
  const remain = data.mucTieuCalo - h.calo;
  if (h.trangThai === "DatChuan") return "Đã chạm mục tiêu hôm nay rồi, tuyệt lắm!";
  if (remain > 0) return `Còn ${fmt(remain)} kcal nữa là đủ, cố lên nhé!`;
  return `Đã vượt ${fmt(-remain)} kcal so với mục tiêu – bữa sau nhẹ nhàng thôi nhé.`;
}

/** Lời chào đầu trang: tranh màu nước tòa nhà PTIT, lời chào theo giờ, tên người dùng, nút chụp bữa và con dấu chuỗi ngày. */
export function HeroGreeting({ data, actions }: { data: Dashboard; actions?: React.ReactNode }) {
  const hour = useClientHour();
  const { user } = useAuth();
  const { data: streak } = useStreak();
  const firstName = user?.hoTen?.trim().split(/\s+/).pop();
  const loai = hour === null ? null : mealTypeByHour(hour);

  return (
    <section
      className="relative isolate overflow-hidden rounded-wobble border-[1.5px] border-rule bg-paper px-5 py-6 shadow-paper sm:px-8 sm:py-8 md:min-h-[230px]"
      aria-label="Lời chào"
    >
      {/* tranh màu nước + lớp giấy phủ để chữ luôn đọc rõ */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-cover bg-center opacity-90 md:bg-[length:auto_135%] md:bg-[position:right_35%] md:bg-no-repeat dark:opacity-45 dark:brightness-90"
        style={{ backgroundImage: "url(/images/ptit-toa-nha-mau-nuoc.jpg)" }}
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--paper)_95%,transparent),color-mix(in_srgb,var(--paper)_78%,transparent))] md:bg-[linear-gradient(90deg,var(--paper)_0%,color-mix(in_srgb,var(--paper)_92%,transparent)_36%,transparent_64%)]"
      />

      <h1 className="h-display text-ink">
        {hour === null ? "Xin chào" : greetingByHour(hour)}
        {firstName && (
          <>
            , <span className="squiggle">{firstName}</span>
          </>
        )}
        !
      </h1>
      <p className="serif-note mt-3 max-w-[470px] text-[17px] leading-snug">
        {longDate(data.ngay)} · mục tiêu hôm nay {fmt(data.mucTieuCalo)} kcal.
        <br />
        {cheer(data)}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button asChild variant="ptit" size="lg">
          <Link href={loai ? `/meals/new?loai=${loai}` : "/meals/new"}>
            <Camera /> {loai ? `Chụp ${mealTypeLabel(loai).toLowerCase()}` : "Thêm bữa ăn"}
          </Link>
        </Button>
        {actions}
      </div>

      {streak && streak.chuoiHienTai > 0 && (
        <div className="stamp absolute bottom-5 right-7 hidden bg-sheet/85 md:inline-grid" aria-label={`Chuỗi ${streak.chuoiHienTai} ngày liên tiếp`}>
          <span>
            chuỗi<b>{streak.chuoiHienTai} ngày</b>liên tiếp
          </span>
        </div>
      )}
    </section>
  );
}

function MacroBar({ label, emoji, value, target, color }: { label: string; emoji: string; value: number; target: number; color: string }) {
  const p = target > 0 ? Math.min((value / target) * 100, 100) : 0;
  return (
    <div className="grid gap-1.5">
      <div className="flex justify-between gap-2 text-sm">
        <span>
          <span aria-hidden>{emoji}</span> {label}
        </span>
        <span className="tabular-nums text-ink-2">
          <b className="text-ink">{fmt(value)}</b> / {fmt(target)} g
        </span>
      </div>
      <div
        className="h-2.5 overflow-hidden rounded-full border border-rule bg-paper-2"
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.round(p)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <span className="pencil-fill block h-full rounded-full" style={{ width: `${p}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

/** Thẻ năng lượng hôm nay: vòng calo vẽ tay + ba thanh macro tô bút chì + tỷ lệ năng lượng. */
export function EnergyCard({ data }: { data: Dashboard }) {
  const { homNay: h } = data;
  const meta = STATE_META[h.trangThai];
  const ring: Ring = { key: "calo", label: "Calo", value: h.calo, target: data.mucTieuCalo, color: MACRO_COLORS.calo };

  return (
    <section className="paper-card p-5 sm:p-6" aria-label="Năng lượng hôm nay">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="h-card">
          <span aria-hidden>🍚</span> Năng lượng hôm nay
        </h2>
        {h.soBuaAn > 0 ? (
          <span className={cn("inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold", meta.bg)}>
            <span aria-hidden className="size-2 rounded-full bg-current" />
            {meta.label}
          </span>
        ) : (
          <span className="shrink-0 whitespace-nowrap rounded-full border border-rule bg-paper-2 px-2.5 py-0.5 text-xs font-semibold text-ink-2">Chưa ghi bữa nào</span>
        )}
      </div>
      <div className="grid items-center justify-items-center gap-5 sm:grid-cols-[150px_1fr] sm:justify-items-stretch">
        <ActivityRings rings={[ring]} size={150} center={{ value: h.calo, caption: `/ ${fmt(data.mucTieuCalo)} kcal` }} />
        <div className="grid w-full gap-3.5">
          <MacroBar label="Chất đạm" emoji="🥚" value={h.chatDam} target={data.mucTieuMacro.chatDam} color={MACRO_COLORS.chatDam} />
          <MacroBar label="Tinh bột" emoji="🍚" value={h.tinhBot} target={data.mucTieuMacro.tinhBot} color={MACRO_COLORS.tinhBot} />
          <MacroBar label="Chất béo" emoji="🥑" value={h.chatBeo} target={data.mucTieuMacro.chatBeo} color={MACRO_COLORS.chatBeo} />
          <p className="serif-note text-sm">
            {h.soBuaAn > 0
              ? `Tỷ lệ năng lượng: đạm ${fmt(data.tyLeMacro.chatDam)}% · tinh bột ${fmt(data.tyLeMacro.tinhBot)}% · béo ${fmt(data.tyLeMacro.chatBeo)}% (khuyến nghị 20 / 50 / 30).`
              : `Đã nạp ${h.phanTramMucTieu}% mục tiêu · khuyến nghị đạm 20% · tinh bột 50% · béo 30% năng lượng.`}
          </p>
        </div>
      </div>
    </section>
  );
}
