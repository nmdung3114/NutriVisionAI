"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Download, FileSpreadsheet, FileText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { DonutLegend, MacroDonut, macroSlices } from "@/components/shared/macro-donut";
import { useReport } from "@/hooks/use-api";
import { reportsApi } from "@/lib/api/dashboard";
import { errorMessage } from "@/lib/api/errors";
import { formatDate, lastNDays, todayStr } from "@/lib/date";
import { fmt } from "@/lib/meal";
import { CALO_LOWER_PCT, CALO_UPPER_PCT } from "@/lib/nutrition";
import { cn } from "@/lib/utils";
import type { Rating, Report, Trend } from "@/types/api";
import { EnergyChart } from "./energy-chart";
import { MonthHeatmap } from "./month-heatmap";

type Preset = "7" | "30" | "custom";

/** Con dấu chấm điểm: xanh khi đạt chuẩn, đỏ khi thấp/cao. */
const RATING: Record<Rating, { top: string; big: string; label: string; green: boolean }> = {
  Thap: { top: "mức", big: "THẤP", label: "Thấp", green: false },
  DatChuan: { top: "ĐẠT", big: "CHUẨN", label: "Đạt chuẩn", green: true },
  Cao: { top: "mức", big: "CAO", label: "Cao", green: false },
};
const TREND: Record<Trend, { label: string; emoji: string; cls: string }> = {
  Tang: { label: "Xu hướng tăng", emoji: "📈", cls: "border-ptit/30 bg-ptit-soft text-danger-strong" },
  Giam: { label: "Xu hướng giảm", emoji: "📉", cls: "border-water/30 bg-water-soft text-info" },
  OnDinh: { label: "Ổn định", emoji: "➖", cls: "border-leaf/30 bg-leaf-soft text-leaf-deep" },
  KhongDuDuLieu: { label: "Chưa đủ dữ liệu xu hướng", emoji: "…", cls: "border-rule bg-paper-2 text-pencil" },
};

function RatingStamp({ r }: { r: Rating }) {
  const s = RATING[r];
  return (
    <span className={cn("stamp stamp-sm absolute bottom-2.5 right-2.5", s.green && "stamp-green")} role="img" aria-label={`Đánh giá: ${s.label}`}>
      <span aria-hidden>
        {s.top}
        <b>{s.big}</b>
      </span>
    </span>
  );
}

const STAT_TILT = ["", "rotate-[0.8deg]", "-rotate-[0.6deg]", "rotate-1"];

function StatNote({ i, color, emoji, label, value, unit, hint, rating }: { i: number; color: string; emoji: string; label: string; value: string; unit: string; hint: string; rating: Rating }) {
  return (
    <article className={cn("sticky-note min-h-[172px] max-sm:min-h-0", color, STAT_TILT[i])}>
      <span className="pin" aria-hidden />
      <p className="font-hand text-lg text-ink-2">
        <span aria-hidden>{emoji}</span> {label}
      </p>
      <p className="mt-1.5 font-hand text-[40px] leading-[1.05] tabular-nums">
        {value} <small className="font-sans text-[13px] text-pencil">{unit}</small>
      </p>
      <p className="mt-1.5 max-w-[calc(100%-78px)] text-[12.5px] text-ink-2">{hint}</p>
      <RatingStamp r={rating} />
    </article>
  );
}

function Recommendations({ items }: { items: Report["khuyenNghi"] }) {
  const style = {
    warning: { cls: "", emoji: "⚠️", label: "Cảnh báo" },
    info: { cls: "sticky-blue", emoji: "ℹ️", label: "Thông tin" },
    success: { cls: "sticky-green", emoji: "✅", label: "Tốt" },
  } as const;
  const tilt = ["", "rotate-[1.3deg]", "", "rotate-[0.6deg]", "-rotate-[1.8deg]", "rotate-1"];
  return (
    <section aria-label="Khuyến nghị thông minh">
      <h2 className="h-card">📌 Khuyến nghị cho giai đoạn này</h2>
      <p className="serif-note mt-1 text-sm">Giấy vàng là điều cần chú ý, giấy xanh là thông tin thêm.</p>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-pencil">Chưa có khuyến nghị cho giai đoạn này.</p>
      ) : (
        <ul className="mt-5 grid gap-x-5 gap-y-7 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((k, i) => {
            const s = style[k.muc] ?? style.info;
            return (
              <li key={i} className={cn("sticky-note pl-12", s.cls, tilt[i % tilt.length])}>
                <span className="pin" aria-hidden />
                <span className="absolute left-3.5 top-[18px] text-xl" role="img" aria-label={s.label}>
                  {s.emoji}
                </span>
                {k.noiDung}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export function ReportsPage() {
  const [preset, setPreset] = useState<Preset>("7");
  const [custom, setCustom] = useState(lastNDays(14));
  const [busy, setBusy] = useState<"pdf" | "csv" | null>(null);

  const range = useMemo(() => (preset === "7" ? lastNDays(7) : preset === "30" ? lastNDays(30) : custom), [preset, custom]);
  const spanDays = custom.from && custom.to ? (new Date(custom.to).getTime() - new Date(custom.from).getTime()) / 86400000 + 1 : 0;
  const customError =
    preset !== "custom" ? null : !custom.from || !custom.to ? "Vui lòng chọn đủ ngày bắt đầu và kết thúc." : custom.from > custom.to ? "Ngày bắt đầu phải trước ngày kết thúc." : spanDays > 366 ? "Khoảng thời gian tối đa 366 ngày." : null;

  const { data, error, isLoading, refetch } = useReport(range.from, range.to, !customError);

  const doExport = async (format: "pdf" | "csv") => {
    setBusy(format);
    try {
      const name = await reportsApi.export(range.from, range.to, format);
      toast.success(`Đã tải ${name}`);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  const trend = data ? TREND[data.xuHuong] : null;
  const hasData = !!data && data.soNgayCoDuLieu > 0;
  const showResult = !isLoading && !error && hasData && !customError;

  return (
    <div>
      <PageHeader
        title="Báo cáo dinh dưỡng"
        description={`Từ ${formatDate(range.from)} đến ${formatDate(range.to)} · trung bình chỉ tính trên các ngày có ghi bữa ăn.`}
        actions={
          showResult && data ? (
            <span className="stamp stamp-green max-sm:hidden" style={{ transform: "rotate(-9deg)" }} role="img" aria-label={`${data.soNgayCoDuLieu}/${data.soNgay} ngày có ghi bữa ăn`}>
              <span aria-hidden>
                giai đoạn<b>{data.soNgayCoDuLieu}/{data.soNgay}</b>ngày ghi
              </span>
            </span>
          ) : undefined
        }
      />

      <section className="paper-card mb-2 p-4" aria-label="Chọn khoảng thời gian">
        <div className="flex flex-wrap items-center gap-3.5">
          <Tabs value={preset} onValueChange={(v) => setPreset(v as Preset)}>
            <TabsList>
              <TabsTrigger value="7" className="px-3.5">7 ngày</TabsTrigger>
              <TabsTrigger value="30" className="px-3.5">30 ngày</TabsTrigger>
              <TabsTrigger value="custom" className="px-3.5">Tùy chọn</TabsTrigger>
            </TabsList>
          </Tabs>
          {showResult && trend && (
            <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[12.5px] font-semibold", trend.cls)}>
              <span aria-hidden>{trend.emoji}</span> {trend.label}
            </span>
          )}
          {showResult && (
            <div className="flex w-full gap-2.5 sm:w-auto lg:ml-auto">
              <Button variant="ptit" size="sm" disabled={!!busy} onClick={() => void doExport("pdf")} className="flex-1 sm:flex-none">
                {busy === "pdf" ? <Download className="animate-bounce" /> : <FileText />} Xuất báo cáo PDF
              </Button>
              <Button variant="outline" size="sm" disabled={!!busy} onClick={() => void doExport("csv")} className="flex-1 sm:flex-none">
                {busy === "csv" ? <Download className="animate-bounce" /> : <FileSpreadsheet />} Xuất dữ liệu CSV
              </Button>
            </div>
          )}
        </div>
        {preset === "custom" && (
          <div className="mt-3.5 flex flex-wrap items-end gap-3">
            <label className="min-w-[170px] text-sm font-semibold text-ink-2 max-sm:w-full">
              Từ ngày
              <Input type="date" max={todayStr()} value={custom.from} onChange={(e) => setCustom((c) => ({ ...c, from: e.target.value }))} className="mt-1" />
            </label>
            <label className="min-w-[170px] text-sm font-semibold text-ink-2 max-sm:w-full">
              Đến ngày
              <Input type="date" max={todayStr()} value={custom.to} onChange={(e) => setCustom((c) => ({ ...c, to: e.target.value }))} className="mt-1" />
            </label>
          </div>
        )}
      </section>
      {customError && <p role="alert" className="mb-4 mt-2 text-sm font-medium text-destructive">{customError}</p>}

      <div className="mt-6">
        {isLoading ? (
          <div className="space-y-4">
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-40 rounded-sm" />
              ))}
            </div>
            <Skeleton className="h-72 rounded-2xl" />
          </div>
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : customError ? null : !data || !hasData ? (
          <EmptyState
            illustration="chart"
            title="Chưa có dữ liệu trong khoảng thời gian này"
            description="Hãy ghi nhận bữa ăn để xem báo cáo dinh dưỡng và nhận khuyến nghị."
            action={
              <Button asChild>
                <Link href="/meals/new">+ Thêm bữa ăn ngay</Link>
              </Button>
            }
          />
        ) : (
          <div className="space-y-8">
            <div>
              <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2 xl:grid-cols-4">
                <StatNote
                  i={0}
                  color=""
                  emoji="🍚"
                  label="Calo trung bình/ngày"
                  value={fmt(data.trungBinhNgay.calo)}
                  unit="kcal"
                  hint={`${fmt(data.phanTramMucTieu)}% mục tiêu (${fmt(data.mucTieuCaloTrungBinh)} kcal) · ${data.soNgayCoDuLieu}/${data.soNgay} ngày có dữ liệu`}
                  rating={data.danhGia.calo}
                />
                <StatNote i={1} color="sticky-pink" emoji="🥚" label="Đạm trung bình" value={fmt(data.trungBinhNgay.chatDam, 1)} unit="g/ngày" hint={`${fmt(data.tyLeNangLuong.chatDam, 1)}% năng lượng`} rating={data.danhGia.chatDam} />
                <StatNote i={2} color="sticky-green" emoji="🌾" label="Tinh bột trung bình" value={fmt(data.trungBinhNgay.tinhBot, 1)} unit="g/ngày" hint={`${fmt(data.tyLeNangLuong.tinhBot, 1)}% năng lượng`} rating={data.danhGia.tinhBot} />
                <StatNote i={3} color="sticky-blue" emoji="🥑" label="Chất béo trung bình" value={fmt(data.trungBinhNgay.chatBeo, 1)} unit="g/ngày" hint={`${fmt(data.tyLeNangLuong.chatBeo, 1)}% năng lượng`} rating={data.danhGia.chatBeo} />
              </div>
              <p className="serif-note mt-3 text-sm">Cách chấm: calo Thấp &lt; {CALO_LOWER_PCT}% · Cao &gt; {CALO_UPPER_PCT}% mục tiêu; đạm/tinh bột/béo so với 20/50/30% năng lượng, Thấp &lt; 85% · Cao &gt; 115%.</p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <section className="paper-card min-w-0 p-5" aria-label="Năng lượng theo ngày">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="h-card">📊 Năng lượng theo ngày</h2>
                  <span className="text-xs text-pencil">vạch đỏ = mục tiêu</span>
                </div>
                <EnergyChart data={data.theoNgay} />
                <p className="mt-1 text-sm">
                  <b>{data.soNgayVuotMucTieu}</b> ngày vượt mục tiêu · <b>{data.soNgayThieuNangLuong}</b> ngày thiếu năng lượng · <b>{data.tongSoBuaAn}</b> bữa ăn
                </p>
                <p className="text-xs text-pencil">Cột cam: vượt {CALO_UPPER_PCT}% mục tiêu · cột xanh đậm: hôm nay.</p>
              </section>

              <section className="paper-card notebook relative min-w-0 py-5 pr-5" aria-label="Cơ cấu nhóm chất">
                <span className="tape" aria-hidden />
                <h2 className="h-card mb-3">🥧 Cơ cấu nhóm chất</h2>
                <div className="grid items-center gap-5 sm:grid-cols-[180px_minmax(0,1fr)]">
                  <MacroDonut slices={macroSlices(data.tyLeNangLuong)} centerLabel={fmt(data.trungBinhNgay.calo)} centerSub="kcal/ngày" unit="%" height={180} />
                  <div className="space-y-3">
                    <DonutLegend slices={macroSlices(data.tyLeNangLuong)} layout="list" notes={["(chuẩn ~20%)", "(~50%)", "(~30%)"]} />
                    <p className="serif-note text-sm">
                      Tỷ lệ năng lượng tính trên cả kỳ. Chất xơ trung bình: {fmt(data.trungBinhNgay.chatXo, 1)} g/ngày.
                    </p>
                  </div>
                </div>
              </section>
            </div>

            <Recommendations items={data.khuyenNghi} />
          </div>
        )}
      </div>

      {/* lịch tháng độc lập với khoảng thời gian đang chọn ở trên */}
      <div className="mt-8 max-w-xl">
        <MonthHeatmap today={todayStr()} />
      </div>
    </div>
  );
}
