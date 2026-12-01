"use client";

import { useMemo, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DatePicker } from "@/components/shared/date-picker";
import { ErrorState } from "@/components/shared/error-state";
import { useAdminStats } from "@/hooks/use-api";
import { daysInRange, formatDate, formatDayMonth, lastNDays, todayStr, validateDateRange } from "@/lib/date";
import { fmt } from "@/lib/meal";
import { cn } from "@/lib/utils";
import type { AdminStatistics, DayCount } from "@/types/api";
import { AdminHeader, LedgerBook, SectionTitle } from "./admin-chrome";
import { HandChart } from "./hand-chart";

type TallyTone = "ink" | "green" | "red" | "blue";

const NUM_TONE: Record<TallyTone, string> = {
  ink: "text-ink",
  green: "text-leaf-deep",
  red: "text-ptit",
  blue: "text-info",
};

interface TallyItem {
  label: string;
  value: string;
  unit?: string;
  hint: React.ReactNode;
  tone?: TallyTone;
}

/** Bốn ô kiểm đếm trong một khung kẻ gọn. */
function TallyGroup({ items }: { items: TallyItem[] }) {
  return (
    <div className="grid grid-cols-2 divide-x divide-y divide-rule rounded-xl border border-rule bg-sheet xl:grid-cols-4 xl:divide-y-0">
      {items.map((t) => (
        <div key={t.label} className="min-w-0 px-4 py-3.5">
          <div className="text-xs font-semibold text-ink-2 sm:text-[13px]">{t.label}</div>
          <div className={cn("mt-2 mb-1 text-2xl font-bold leading-none tabular-nums sm:text-3xl", NUM_TONE[t.tone ?? "ink"])}>
            {t.value}
            {t.unit && <small className="ml-1 text-sm font-medium text-pencil">{t.unit}</small>}
          </div>
          <div className="text-xs text-pencil">{t.hint}</div>
        </div>
      ))}
    </div>
  );
}

function ChartCard({ title, sub, children, className }: { title: string; sub: string; children: React.ReactNode; className?: string }) {
  return (
    <section aria-label={title} className={cn("min-w-0 rounded-xl border border-rule bg-sheet p-4 shadow-xs sm:p-5", className)}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="text-base font-semibold text-ink">{title}</h2>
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

function Content({ data }: { data: AdminStatistics }) {
  const pending = Math.max(0, data.tongNguoiDung - data.nguoiDungHoatDong - data.nguoiDungBiKhoa);
  const days = data.aiTheoNgay.length || data.buaAnTheoNgay.length;
  const failPct = data.soAnhAIXuLy > 0 ? (data.soLanAIThatBai / data.soAnhAIXuLy) * 100 : null;
  const meals = data.buaAnTheoNgay;
  const n = meals.length;

  return (
    <>
      <LedgerBook label="Số liệu tổng hợp" className="mt-0">
        <SectionTitle title="Người dùng & bữa ăn" chip="toàn thời gian" />
        <TallyGroup
          items={[
            { label: "Tổng người dùng", value: fmt(data.tongNguoiDung), hint: "kể cả tài khoản chờ xác thực", tone: "ink" },
            {
              label: "Đang hoạt động",
              value: fmt(data.nguoiDungHoatDong),
              hint: pending > 0 ? `${fmt(pending)} tài khoản còn chờ xác thực email` : "đã xác thực email, không bị khóa",
              tone: "green",
            },
            { label: "Bị khóa", value: fmt(data.nguoiDungBiKhoa), hint: "đã bị quản trị viên khóa", tone: data.nguoiDungBiKhoa > 0 ? "red" : "ink" },
            { label: "Tổng bữa ăn", value: fmt(data.tongBuaAn), hint: "bữa đã xác nhận, chưa xóa", tone: "ink" },
          ]}
        />

        <SectionTitle
          className="mt-6"
          title="Nhận diện AI"
          chip={`${days} ngày${days ? `: ${range(data.aiTheoNgay)}` : ""}`}
        />
        <TallyGroup
          items={[
            { label: "Ảnh AI đã xử lý", value: fmt(data.soAnhAIXuLy), hint: `lượt nhận diện ghi trong ${days} ngày`, tone: "blue" },
            {
              label: "Lần AI thất bại",
              value: fmt(data.soLanAIThatBai),
              hint: `không nhận được phản hồi từ AI${failPct !== null ? ` (≈ ${fmt(failPct, 1)}%)` : ""}`,
              tone: data.soLanAIThatBai > 0 ? "red" : "ink",
            },
            {
              label: "Tỷ lệ AI chính xác",
              value: data.tyLeAIChinhXacPhanTram === null ? "–" : fmt(data.tyLeAIChinhXacPhanTram, 1),
              unit: data.tyLeAIChinhXacPhanTram === null ? undefined : "%",
              hint: accuracyHint(data.soBuaAIDaXacNhan),
              tone: "green",
            },
            {
              label: "Thời gian xử lý AI TB",
              value: data.thoiGianXuLyAITrungBinhMs === null ? "–" : fmt(data.thoiGianXuLyAITrungBinhMs / 1000, 1),
              unit: data.thoiGianXuLyAITrungBinhMs === null ? undefined : "giây",
              hint: "chỉ tính lượt thành công",
              tone: "ink",
            },
          ]}
        />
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
        </ChartCard>

        <ChartCard title="Lượt nhận diện AI" sub={`${fmt(sum(data.aiTheoNgay))} lượt / ${data.aiTheoNgay.length} ngày`}>
          <HandChart
            data={data.aiTheoNgay}
            kind="area"
            tone="water"
            unit="lượt nhận diện"
            label={`Biểu đồ vùng số lượt nhận diện AI mỗi ngày, tổng ${fmt(sum(data.aiTheoNgay))} lượt trong ${data.aiTheoNgay.length} ngày`}
          />
        </ChartCard>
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
        extra={
          !customError ? (
            <div>
              Kỳ số liệu: <b className="text-ink">{periodText}</b> ({spanDays} ngày)
            </div>
          ) : undefined
        }
      />

      <section aria-label="Chọn kỳ thống kê" className="mb-6 mt-5 rounded-xl border border-rule bg-sheet p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5">
          <span className="text-sm font-semibold text-ink-2">Kỳ thống kê:</span>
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
            <div className="min-w-[170px] text-sm font-semibold text-ink-2 max-sm:w-full">
              <label htmlFor="stats-from" className="block">Từ ngày</label>
              <DatePicker
                id="stats-from"
                max={custom.to && custom.to < today ? custom.to : today}
                value={custom.from}
                onChange={(v) => setCustom((c) => ({ ...c, from: v }))}
                aria-invalid={!!customError}
                className="mt-1 font-normal"
              />
            </div>
            <div className="min-w-[170px] text-sm font-semibold text-ink-2 max-sm:w-full">
              <label htmlFor="stats-to" className="block">Đến ngày</label>
              <DatePicker
                id="stats-to"
                min={custom.from || undefined}
                max={today}
                value={custom.to}
                onChange={(v) => setCustom((c) => ({ ...c, to: v }))}
                aria-invalid={!!customError}
                className="mt-1 font-normal"
              />
            </div>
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
          <Content data={data} />
        </div>
      )}
    </div>
  );
}
