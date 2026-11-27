"use client";

import { Bot, Camera, Lock, Target, Timer, UserCheck, Users, UtensilsCrossed } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { useAdminStats } from "@/hooks/use-api";
import { formatDate, formatDayMonth } from "@/lib/date";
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

function Content({ data }: { data: AdminStatistics }) {
  const pending = Math.max(0, data.tongNguoiDung - data.nguoiDungHoatDong - data.nguoiDungBiKhoa);
  const days = data.aiTheoNgay.length || data.buaAnTheoNgay.length;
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
              hint: "Bữa ăn người dùng không phải sửa",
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
        <p className="serif-note mt-3 text-[13.5px]">Số liệu AI tính trong {days} ngày gần nhất, tới hết hôm nay.</p>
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
  const { data, error, isLoading, refetch } = useAdminStats();
  const series = data?.aiTheoNgay ?? [];
  return (
    <div>
      <AdminHeader
        crumb="Thống kê"
        title="Thống kê hệ thống"
        description="Số liệu tổng hợp 30 ngày gần nhất. Quản trị viên không xem được dữ liệu cá nhân hay bữa ăn của người dùng."
        extra={
          series.length ? (
            <div>
              Kỳ số liệu:{" "}
              <b className="text-ink">
                {formatDayMonth(series[0].ngay)} – {formatDate(series[series.length - 1].ngay)}
              </b>{" "}
              ({series.length} ngày)
            </div>
          ) : undefined
        }
      />
      {isLoading ? (
        <LedgerBook label="Đang tải số liệu">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4" role="status" aria-label="Đang tải">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-[104px] rounded" />
            ))}
          </div>
        </LedgerBook>
      ) : error || !data ? (
        <LedgerBook label="Lỗi tải số liệu">
          <ErrorState error={error} onRetry={() => void refetch()} />
        </LedgerBook>
      ) : (
        <Content data={data} />
      )}
    </div>
  );
}
