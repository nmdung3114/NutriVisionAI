"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Scale, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useWeight } from "@/hooks/use-api";
import { weightApi } from "@/lib/api/tracking";
import { errorMessage } from "@/lib/api/errors";
import { formatDate, todayStr } from "@/lib/date";
import { fmt } from "@/lib/meal";
import { cn } from "@/lib/utils";
import { bmiChip } from "@/features/profile/bmi-chip";
import { WeightChart } from "./weight-chart";

const RANGES = [
  { value: "30", label: "30 ngày" },
  { value: "90", label: "90 ngày" },
  { value: "365", label: "1 năm" },
];

function Delta({ label, value }: { label: string; value: number | null }) {
  return (
    <Metric label={label}>
      {value === null ? (
        <span className="text-pencil">–</span>
      ) : (
        <span className={cn(value > 0 ? "text-ptit" : value < 0 ? "text-leaf" : "")}>
          {value > 0 ? "↑ +" : value < 0 ? "↓ " : ""}
          {fmt(value, 1)} <small className="font-sans text-[13px] text-pencil">kg</small>
        </span>
      )}
    </Metric>
  );
}

function Metric({ label, children, extra }: { label: string; children: React.ReactNode; extra?: React.ReactNode }) {
  return (
    <div className="rounded-xl border-[1.5px] border-dashed border-[var(--grid-strong)] bg-sheet/70 px-3.5 py-3">
      <p className="text-[12.5px] font-semibold text-pencil">{label}</p>
      <p className="font-hand text-[30px] leading-[1.1] tabular-nums">{children}</p>
      {extra}
    </div>
  );
}

/** Cân nặng hiện tại, thay đổi 7/30 ngày, BMI, biểu đồ theo thời gian và form ghi cân nặng. */
export function WeightCard() {
  const [range, setRange] = useState("90");
  const { data, isLoading } = useWeight(Number(range));
  const qc = useQueryClient();
  const [kg, setKg] = useState("");
  const [ngay, setNgay] = useState(todayStr());
  const [ghiChu, setGhiChu] = useState("");
  const [error, setError] = useState<string | null>(null);

  const refresh = () => {
    for (const k of ["weight", "profile", "dashboard", "suggestions"]) void qc.invalidateQueries({ queryKey: [k] });
  };
  const log = useMutation({
    mutationFn: () => weightApi.log({ canNang: Number(kg.replace(",", ".")), ngay, ghiChu: ghiChu || undefined }),
    onSuccess: () => {
      refresh();
      toast.success(`Đã ghi ${kg} kg`);
      setKg("");
      setGhiChu("");
    },
    onError: (e) => setError(errorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: (id: string) => weightApi.remove(id),
    onSuccess: () => {
      refresh();
      toast.success("Đã xóa bản ghi");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = Number(kg.replace(",", "."));
    if (!kg || Number.isNaN(v) || v < 10 || v > 150) return setError("Cân nặng phải trong khoảng 10–150 kg.");
    setError(null);
    log.mutate();
  };

  if (isLoading) return <Skeleton className="h-96 rounded-2xl" />;
  const rows = data?.danhSach ?? [];
  const bmiTone = data?.bmi != null ? bmiChip(data.bmi) : "bg-paper-2 text-ink-2";

  return (
    <section className="paper-card notebook punched relative py-5 pr-5 sm:py-6 sm:pr-6" aria-label="Theo dõi cân nặng">
      <span className="tape tape-right" aria-hidden />
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="h-card">⚖️ Cân nặng</h2>
          <p className="serif-note text-sm">Bản ghi mới nhất được cập nhật vào hồ sơ và tính lại BMI, TDEE.</p>
        </div>
        <Tabs value={range} onValueChange={setRange}>
          <TabsList aria-label="Khoảng thời gian">
            {RANGES.map((r) => (
              <TabsTrigger key={r.value} value={r.value} className="px-3">
                {r.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Metric label="Hiện tại">
          {data?.hienTai != null ? (
            <>
              {fmt(data.hienTai, 1)} <small className="font-sans text-[13px] text-pencil">kg</small>
            </>
          ) : (
            <span className="text-pencil">–</span>
          )}
        </Metric>
        <Delta label="7 ngày" value={data?.thayDoi7Ngay ?? null} />
        <Delta label="30 ngày" value={data?.thayDoi30Ngay ?? null} />
        <Metric
          label="BMI"
          extra={
            data?.phanLoaiBmi && (
              <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold", bmiTone)}>{data.phanLoaiBmi}</span>
            )
          }
        >
          {data?.bmi != null ? fmt(data.bmi, 1) : <span className="text-pencil">–</span>}
        </Metric>
      </div>

      <div className="mt-6 grid gap-7 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          {rows.length < 2 ? (
            <div className="flex h-56 flex-col items-center justify-center rounded-xl border-2 border-dashed border-rule bg-sheet/60 text-center text-sm text-pencil">
              <Scale className="mb-2 size-8 opacity-60" aria-hidden />
              <span className="font-hand text-lg text-ink-2">Ghi ít nhất 2 lần để xem biểu đồ cân nặng.</span>
            </div>
          ) : (
            <>
              <WeightChart rows={rows} days={Number(range)} />
              <p className="serif-note mt-1 text-sm">Rê chuột lên một điểm để xem ngày, số kg và ghi chú.</p>
            </>
          )}

          {rows.length > 0 && (
            <div className="mt-5">
              <h3 className="font-hand text-xl">Lần ghi gần đây</h3>
              <ul className="mt-1">
                {[...rows].reverse().slice(0, 15).map((w) => (
                  <li key={w.id} className="grid grid-cols-[84px_58px_minmax(0,1fr)_34px] items-center gap-1.5 border-b border-dashed border-rule py-1.5 text-sm sm:grid-cols-[96px_70px_minmax(0,1fr)_36px] sm:gap-2.5">
                    <span className="tabular-nums">{formatDate(w.ngay)}</span>
                    <span className="font-hand text-[19px] tabular-nums">{fmt(w.canNang, 1)}</span>
                    <span className="truncate text-[13px] text-pencil">{w.ghiChu || "—"}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 text-pencil hover:bg-ptit-soft hover:text-ptit"
                      aria-label={`Xóa bản ghi ngày ${formatDate(w.ngay)}`}
                      disabled={remove.isPending}
                      onClick={() => remove.mutate(w.id)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </li>
                ))}
              </ul>
              <p className="mt-1 text-xs text-pencil">Hiển thị tối đa 15 lần ghi gần nhất.</p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <form onSubmit={submit} className="paper-card relative space-y-3.5 p-5" noValidate aria-label="Ghi cân nặng">
            <span className="tape tape-green" aria-hidden />
            <h3 className="h-card text-xl">✏️ Ghi cân nặng</h3>
            <label className="block text-sm font-semibold text-ink-2">
              Cân nặng (kg)
              <Input inputMode="decimal" placeholder="VD: 62,5" value={kg} onChange={(e) => setKg(e.target.value)} className="mt-1" aria-invalid={!!error} />
            </label>
            <label className="block text-sm font-semibold text-ink-2">
              Ngày
              <Input type="date" max={todayStr()} value={ngay} onChange={(e) => setNgay(e.target.value)} className="mt-1" />
            </label>
            <label className="block text-sm font-semibold text-ink-2">
              Ghi chú (tùy chọn)
              <Input maxLength={200} placeholder="VD: sau khi tập" value={ghiChu} onChange={(e) => setGhiChu(e.target.value)} className="mt-1" />
              <span className="mt-1 block text-xs font-normal text-pencil">Tối đa 200 ký tự.</span>
            </label>
            {error && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full font-bold" disabled={log.isPending}>
              {log.isPending && <Loader2 className="animate-spin" />} Lưu cân nặng
            </Button>
            <p className="text-xs text-pencil">Mỗi ngày một lần ghi – ghi lại trong cùng ngày sẽ cập nhật số cũ.</p>
          </form>
          <aside className="sticky-note sticky-green rotate-[1.2deg]">
            <span className="pin" aria-hidden />
            <h4>Mẹo cân chuẩn</h4>
            Cân vào buổi sáng, sau khi đi vệ sinh và trước khi ăn – các lần ghi mới so sánh được với nhau.
          </aside>
        </div>
      </div>
    </section>
  );
}
