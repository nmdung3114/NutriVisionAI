"use client";

import { MetricHelp, type MetricTopic } from "@/components/shared/metric-help";
import { bmiChip } from "./bmi-chip";
import { bmiClass } from "@/lib/health";
import { fmt } from "@/lib/meal";
import { cn } from "@/lib/utils";

function Mc({ label, help, value, unit, hint, extra, target }: { label: string; help?: MetricTopic; value: string; unit?: string; hint: string; extra?: React.ReactNode; target?: boolean }) {
  return (
    <div className={cn("paper-card px-4 py-3.5", target && "border-ptit/30 bg-ptit-soft")}>
      <p className="flex items-center gap-1.5 font-hand text-[17px] text-ink-2">
        <span>{label}</span>
        {help && <MetricHelp topic={help} />}
      </p>
      <p className={cn("font-hand text-[28px] leading-[1.05] tabular-nums sm:text-[34px]", target && "text-ptit-deep")}>
        {value} {unit && <small className="font-sans text-[13px] text-pencil">{unit}</small>}
      </p>
      {extra}
      <p className="mt-1 text-xs text-pencil">{hint}</p>
    </div>
  );
}

export function MetricsCards({
  bmi,
  bmr,
  tdee,
  preview,
  target,
}: {
  bmi: number | null;
  bmr: number | null;
  tdee: number | null;
  preview: boolean;
  /** Mục tiêu calo đang lưu trên server (tùy chọn). */
  target?: { value: number; note: string };
}) {
  const cls = bmi !== null ? bmiClass(bmi) : null;
  return (
    <div className="@container">
      <div className={cn("grid grid-cols-2 gap-4", target ? "@2xl:grid-cols-4" : "@lg:grid-cols-3")}>
        <Mc
          label="BMI"
          help="bmi"
          value={bmi !== null ? fmt(bmi, 1) : "–"}
          hint="Chỉ số khối cơ thể (WHO)"
          extra={cls && bmi !== null && <span className={cn("mt-0.5 inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold", bmiChip(bmi))}>{cls.label}</span>}
        />
        <Mc label="BMR" help="bmr" value={bmr !== null ? fmt(bmr) : "–"} unit="kcal" hint="Năng lượng cơ bản khi nghỉ ngơi" />
        <Mc label="TDEE" help="tdee" value={tdee !== null ? fmt(tdee) : "–"} unit="kcal" hint="Năng lượng tiêu hao mỗi ngày" />
        {target && <Mc label="Mục tiêu" value={fmt(target.value)} unit="kcal/ngày" hint={target.note} target />}
      </div>
      {preview && <p className="serif-note mt-2 text-sm">Đang hiển thị giá trị ước tính theo thông tin bạn nhập. Bấm &quot;Lưu hồ sơ&quot; để cập nhật chính thức.</p>}
    </div>
  );
}
