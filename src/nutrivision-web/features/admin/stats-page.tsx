"use client";

import { useMemo, useState } from "react";
import { Bot, Camera, Lock, Target, Timer, UserCheck, Users, UtensilsCrossed } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ErrorState } from "@/components/shared/error-state";
import { useAdminStats } from "@/hooks/use-api";
import { daysInRange, formatDate, formatDayMonth, lastNDays, todayStr, validateDateRange } from "@/lib/date";
import { fmt } from "@/lib/meal";
import { cn } from "@/lib/utils";
import type { AdminStatistics, DayCount } from "@/types/api";
import { AdminHeader, LedgerBook, NoteSticky, SectionTitle } from "./admin-chrome";
import { HandChart } from "./hand-chart";

type TallyTone = "ink" | "green" | "red" | "blue";

const NUM_TONE: Record<TallyTone, string> = {
  ink: "text-ink",
  green: "text-leaf-deep",
  red: "text-ptit",
  blue: "text-info",
};

const ICON_TONE: Record<TallyTone, string> = {
  ink: "bg-paper-2 text-ink-2",
  green: "bg-leaf-soft text-leaf-deep",
  red: "bg-ptit-soft text-ptit-deep",
  blue: "bg-water-soft text-info",
};

interface TallyItem {
  label: string;
  value: string;
  unit?: string;
  hint: React.ReactNode;
  icon: React.ReactNode;
  tone: TallyTone;
}

/** Bốn ô kiểm đếm trong một khung kẻ, ngăn bằng nét đứt. */
function TallyGroup({ items }: { items: TallyItem[] }) {
  return (
    <div className="grid grid-cols-2 rounded-[4px] border-[1.5px] border-ink-2 bg-sheet xl:grid-cols-4">
      {items.map((t, i) => (
        <div
          key={t.label}
          className={cn(
            "relative min-w-0 border-dashed border-rule px-2.5 py-3 sm:px-4 sm:py-3.5",
            i % 2 === 0 && "border-r-[1.5px]",
            i === 1 && "xl:border-r-[1.5px]",
            i === 3 && "xl:border-r-0",
            i < 2 && "border-b-[1.5px] xl:border-b-0",
          )}
        >
          <div className="flex items-center gap-1.5 font-hand text-[15px] text-ink-2 sm:gap-2 sm:text-[17px]">
            <span className={cn("grid size-[22px] shrink-0 place-items-center rounded-md [&_svg]:size-3.5", ICON_TONE[t.tone])} aria-hidden>
              {t.icon}
            </span>
            <span className="min-w-0">{t.label}</span>
          </div>
          <div className={cn("mt-1.5 mb-1 font-hand text-[32px] leading-none tabular-nums sm:text-[42px]", NUM_TONE[t.tone])}>
            {t.value}
            {t.unit && <small className="ml-1 font-sans text-[15px] text-pencil">{t.unit}</small>}
          </div>
          <div className="text-[12.5px] text-pencil">{t.hint}</div>
        </div>
      ))}
    </div>
  );
}

function ChartCard({ title, sub, children, className }: { title: string; sub: string; children: React.ReactNode; className?: string }) {
  return (
    <section aria-label={title} className={cn("paper-card min-w-0 p-4 sm:p-5", className)}>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="h-card text-ink">{title}</h2>
        <span className="text-xs text-pencil">{sub}</span>
      </div>
      {children}
    </section>
  );
}

const sum = (d: DayCount[]) => d.reduce((a, b) => a + b.soLuong, 0);

function range(d: DayCount[]): string {
  if (!d.length) return "";
  return `${formatDayMonth(d[0].ngay)} – ${formatDayMonth(d[d.length - 1].ngay)}`;
}

type Preset = "7" | "30" | "90" | "custom";
const MAX_DAYS = 366; // khớp giới hạn backend

/** Mẫu số dưới ~20 bữa thì tỷ lệ % dao động mạnh – nhắc người đọc. */
const SMALL_SAMPLE = 20;

function accuracyHint(n: number) {
  if (n === 0) return "chưa có bữa AI nào được xác nhận trong kỳ";
  return (
    <>
      <b className="text-ink-2">n = {fmt(n)}</b> bữa AI đã xác nhận · tỷ lệ bữa không phải sửa{n < SMALL_SAMPLE && " · mẫu còn nhỏ, chỉ tham khảo"}
    </>
  );
}

function Content({ data, period }: { data: AdminStatistics; period: { from: string; to: string } }) {
  const pending = Math.max(0, data.tongNguoiDung - data.nguoiDungHoatDong - data.nguoiDungBiKhoa);
  const days = data.aiTheoNgay.length || data.buaAnTheoNgay.length;
  // Kỳ của chính dữ liệu đang hiển thị (khi đổi kỳ, dữ liệu cũ còn hiện mờ tới lúc có số mới).
  const shown = data.aiTheoNgay.length ? { from: data.aiTheoNgay[0].ngay, to: data.aiTheoNgay[data.aiTheoNgay.length - 1].ngay } : period;
  const endsToday = shown.to === todayStr();
  const failPct = data.soAnhAIXuLy > 0 ? (data.soLanAIThatBai / data.soAnhAIXuLy) * 100 : null;
  const meals = data.buaAnTheoNgay;
  const n = meals.length;

  return (
    <>
      <LedgerBook label="Số liệu tổng hợp" className="mt-0">
        <SectionTitle title="Mục A · Sổ người dùng & bữa ăn" chip="toàn thời gian" />
        <TallyGroup
          items={[
            { label: "Tổng người dùng", value: fmt(data.tongNguoiDung), hint: "kể cả tài khoản chờ xác thực", icon: <Users />, tone: "ink" },
            {
              label: "Đang hoạt động",
              value: fmt(data.nguoiDungHoatDong),
              hint: pending > 0 ? `${fmt(pending)} tài khoản còn chờ xác thực email` : "đã xác thực email, không bị khóa",
              icon: <UserCheck />,
              tone: "green",
            },
            { label: "Bị khóa", value: fmt(data.nguoiDungBiKhoa), hint: "đã bị quản trị viên khóa", icon: <Lock />, tone: "red" },
            { label: "Tổng bữa ăn", value: fmt(data.tongBuaAn), hint: "bữa đã xác nhận, chưa xóa", icon: <UtensilsCrossed />, tone: "ink" },
          ]}
        />

        <SectionTitle
          className="mt-6"
          title="Mục B · Sổ nhận diện AI"
          chip={`${days} ngày${days ? `: ${range(data.aiTheoNgay)}` : ""}`}
        />
        <TallyGroup
          items={[
            { label: "Ảnh AI đã xử lý", value: fmt(data.soAnhAIXuLy), hint: `lượt nhận diện ghi trong ${days} ngày`, icon: <Camera />, tone: "blue" },
            {
              label: "Lần AI thất bại",
              value: fmt(data.soLanAIThatBai),
              hint: `không nhận được phản hồi từ AI${failPct !== null ? ` (≈ ${fmt(failPct, 1)}%)` : ""}`,
              icon: <Bot />,
              tone: "red",
            },
            {
              label: "Tỷ lệ AI chính xác",
              value: data.tyLeAIChinhXacPhanTram === null ? "–" : fmt(data.tyLeAIChinhXacPhanTram, 1),
              unit: data.tyLeAIChinhXacPhanTram === null ? undefined : "%",
              hint: accuracyHint(data.soBuaAIDaXacNhan),
              icon: <Target />,
              tone: "green",
            },
            {
              label: "Thời gian xử lý AI TB",
              value: data.thoiGianXuLyAITrungBinhMs === null ? "–" : fmt(data.thoiGianXuLyAITrungBinhMs / 1000, 1),
              unit: data.thoiGianXuLyAITrungBinhMs === null ? undefined : "giây",
              hint: "chỉ tính lượt thành công",
              icon: <Timer />,
              tone: "ink",
            },
          ]}
        />
        <p className="serif-note mt-3 text-[13.5px]">
          Số liệu AI tính trong kỳ {formatDate(shown.from)} – {formatDate(shown.to)} ({days} ngày{endsToday ? ", tới hết hôm nay" : ""}). Mục A luôn là toàn thời gian.
        </p>
      </LedgerBook>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <ChartCard title="Bữa ăn ghi nhận theo ngày" sub="bữa đã xác nhận, theo ngày ăn" className="lg:col-span-2">
          <div className="overflow-x-auto" tabIndex={0} aria-label="Biểu đồ, vuốt ngang để xem đủ các ngày">
            <div className="min-w-[820px] lg:min-w-0">
              <HandChart
                data={meals}
                kind="bar"
                tone="leaf"
                unit="bữa"
                width={1100}
                showAverage
                label={`Biểu đồ cột số bữa ăn ghi nhận mỗi ngày${n ? ` từ ${formatDate(meals[0].ngay)} đến ${formatDate(meals[n - 1].ngay)}` : ""}, tổng ${fmt(sum(meals))} bữa`}
              />
            </div>
          </div>
          <p className="mt-1 text-xs text-pencil lg:hidden">← vuốt ngang để xem đủ {n} ngày</p>
          <div className="mt-1.5 flex flex-wrap gap-x-3.5 gap-y-1 text-[12.5px] text-pencil">
            <span>
              <i className="mr-1 inline-block h-2.5 w-3.5 rounded-[2px] border-[1.5px] border-ink bg-leaf/55 align-[-1px]" />
              số bữa trong ngày
            </span>
            <span>
              <i className="mr-1 inline-block h-2.5 w-3.5 rounded-[2px] border-[1.5px] border-dashed border-ink bg-sheet align-[-1px]" />
              hôm nay, còn đang ghi
            </span>
            {n > 1 && <span className="text-ptit">- - - trung bình {n - 1} ngày trước (không tính hôm nay)</span>}
          </div>
        </ChartCard>

        <ChartCard title="Người dùng mới" sub={`${fmt(sum(data.nguoiDungMoiTheoNgay))} tài khoản / ${data.nguoiDungMoiTheoNgay.length} ngày`}>
          <HandChart
            data={data.nguoiDungMoiTheoNgay}
            kind="area"
            tone="ptit"
            unit="tài khoản mới"
            label={`Biểu đồ vùng số tài khoản mới mỗi ngày, tổng ${fmt(sum(data.nguoiDungMoiTheoNgay))} trong ${data.nguoiDungMoiTheoNgay.length} ngày`}
          />
          <p className="mt-1 text-xs text-pencil">rê chuột lên chấm để xem số liệu từng ngày</p>
        </ChartCard>

        <ChartCard title="Lượt nhận diện AI" sub={`${fmt(sum(data.aiTheoNgay))} lượt / ${data.aiTheoNgay.length} ngày`}>
          <HandChart
            data={data.aiTheoNgay}
            kind="area"
            tone="water"
            unit="lượt nhận diện"
            label={`Biểu đồ vùng số lượt nhận diện AI mỗi ngày, tổng ${fmt(sum(data.aiTheoNgay))} lượt trong ${data.aiTheoNgay.length} ngày`}
          />
          <p className="mt-1 text-xs text-pencil">rê chuột lên chấm để xem số liệu từng ngày</p>
        </ChartCard>
      </div>

      <div className="mt-9 grid items-start gap-6 md:grid-cols-2 xl:grid-cols-[1.2fr_1fr_1fr]">
        <NoteSticky tone="pink" title="🔐 Quyền riêng tư">
          Quản trị viên <b>không xem bữa ăn, ảnh món ăn hay hồ sơ</b> của người dùng. Mọi con số ở đây chỉ là số đếm tổng hợp, ẩn danh.
        </NoteSticky>
        <NoteSticky tone="blue" tilt="1deg" title="Cách tính “chính xác”">
          Trong các lượt AI thành công gắn với bữa đã xác nhận: tỷ lệ bữa người dùng <i>không phải sửa</i> món hay khẩu phần.
        </NoteSticky>
      </div>
    </>
  );
}

export function AdminStatsPage() {
  const [preset, setPreset] = useState<Preset>("30");
  const [custom, setCustom] = useState(() => lastNDays(30));
  const today = todayStr();
  const customError = preset === "custom" ? validateDateRange(custom.from, custom.to, MAX_DAYS, today) : null;
  const period = useMemo(() => (preset === "custom" ? custom : lastNDays(Number(preset), today)), [preset, custom, today]);
  const { data, error, isLoading, isFetching, refetch } = useAdminStats(period.from, period.to, !customError);
  const spanDays = daysInRange(period.from, period.to);
  const periodText = `${formatDayMonth(period.from)} – ${formatDate(period.to)}`;

  return (
    <div>
      <AdminHeader
        crumb="Thống kê"
        title="Thống kê hệ thống"
        description="Số liệu tổng hợp theo kỳ bạn chọn. Quản trị viên không xem được dữ liệu cá nhân hay bữa ăn của người dùng."
        extra={
          !customError ? (
            <div>
              Kỳ số liệu: <b className="text-ink">{periodText}</b> ({spanDays} ngày)
            </div>
          ) : undefined
        }
      />

      <section aria-label="Chọn kỳ thống kê" className="paper-card mb-6 mt-6 p-4">
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5">
          <span className="font-hand text-[17px] text-ink-2">Kỳ thống kê:</span>
          <Tabs value={preset} onValueChange={(v) => setPreset(v as Preset)}>
            <TabsList>
              <TabsTrigger value="7" className="px-3">7 ngày</TabsTrigger>
              <TabsTrigger value="30" className="px-3">30 ngày</TabsTrigger>
              <TabsTrigger value="90" className="px-3">90 ngày</TabsTrigger>
              <TabsTrigger value="custom" className="px-3">Tùy chọn</TabsTrigger>
            </TabsList>
          </Tabs>
          {!customError && (
            <span className="text-[13px] text-pencil lg:ml-auto" aria-live="polite">
              Đang xem <b className="text-ink-2">{formatDate(period.from)} – {formatDate(period.to)}</b> · {spanDays} ngày
            </span>
          )}
        </div>
        {preset === "custom" && (
          <div className="mt-3.5 flex flex-wrap items-end gap-3">
            <label className="min-w-[170px] text-sm font-semibold text-ink-2 max-sm:w-full">
              Từ ngày
              <Input
                type="date"
                max={custom.to && custom.to < today ? custom.to : today}
                value={custom.from}
                onChange={(e) => setCustom((c) => ({ ...c, from: e.target.value }))}
                aria-invalid={!!customError}
                className="mt-1"
              />
            </label>
            <label className="min-w-[170px] text-sm font-semibold text-ink-2 max-sm:w-full">
              Đến ngày
              <Input
                type="date"
                min={custom.from || undefined}
                max={today}
                value={custom.to}
                onChange={(e) => setCustom((c) => ({ ...c, to: e.target.value }))}
                aria-invalid={!!customError}
                className="mt-1"
              />
            </label>
            <span className="pb-2 text-xs text-pencil">tối đa {MAX_DAYS} ngày, không quá hôm nay</span>
          </div>
        )}
        {customError && <p role="alert" className="mt-2.5 text-sm font-medium text-destructive">{customError}</p>}
      </section>
      {isLoading ? (
        <LedgerBook label="Đang tải số liệu">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4" role="status" aria-label="Đang tải">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-[104px] rounded" />
            ))}
          </div>
        </LedgerBook>
      ) : customError ? null : error || !data ? (
        <LedgerBook label="Lỗi tải số liệu">
          <ErrorState error={error} onRetry={() => void refetch()} />
        </LedgerBook>
      ) : (
        <div className={cn("transition-opacity", isFetching && "opacity-70")}>
          <Content data={data} period={period} />
        </div>
      )}
    </div>
  );
}
