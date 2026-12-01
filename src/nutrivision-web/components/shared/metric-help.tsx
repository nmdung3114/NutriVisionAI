"use client";

import { CircleHelp } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export type MetricTopic = "bmi" | "bmr" | "tdee";

const CONTENT: Record<
  MetricTopic,
  {
    title: string;
    body: string;
    points?: { label: string; desc: string }[];
    note?: string;
  }
> = {
  bmi: {
    title: "BMI — Chỉ số khối cơ thể",
    body: "Đo tương quan giữa cân nặng và chiều cao (cân nặng ÷ chiều cao²) để ước lượng mức độ gầy hay béo.",
    points: [
      { label: "< 18,5", desc: "Gầy" },
      { label: "18,5 – 24,9", desc: "Bình thường" },
      { label: "25 – 29,9", desc: "Thừa cân" },
      { label: "≥ 30", desc: "Béo phì" },
    ],
    note: "Phân loại theo chuẩn WHO; người tập gym nhiều cơ bắp có thể có BMI cao hơn thực tế.",
  },
  bmr: {
    title: "BMR — Trao đổi chất cơ bản",
    body: "Lượng calo tối thiểu cơ thể tự đốt mỗi ngày chỉ để duy trì sự sống (thở, tim đập, tuần hoàn…) khi nghỉ ngơi hoàn toàn.",
    note: "Không nên ăn thấp hơn mức BMR trong thời gian dài để tránh mệt mỏi, mất cơ.",
  },
  tdee: {
    title: "TDEE — Tổng calo tiêu hao/ngày",
    body: "Tổng năng lượng bạn đốt trong 1 ngày, bằng BMR nhân với mức độ vận động hằng ngày.",
    note: "Ăn bằng TDEE để giữ cân · ít hơn 300–500 kcal để giảm cân · nhiều hơn để tăng cân.",
  },
};

/** Nút ? mở popover giải thích ngắn gọn các chỉ số sức khỏe (BMI, BMR, TDEE) cho người mới. */
export function MetricHelp({ topic }: { topic: MetricTopic }) {
  const item = CONTENT[topic];
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`Giải thích ${item.title}`}
          className="inline-flex size-4 shrink-0 items-center justify-center rounded-full text-pencil transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-star"
        >
          <CircleHelp className="size-3.5" aria-hidden />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 rounded-xl border-[1.5px] border-rule bg-sheet p-3.5 text-xs leading-relaxed text-ink shadow-md">
        <p className="font-semibold text-ink">{item.title}</p>
        <p className="mt-1 text-ink-2">{item.body}</p>
        {item.points && (
          <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 rounded-lg bg-paper-2/70 px-2.5 py-2 text-[11.5px]">
            {item.points.map((p) => (
              <li key={p.label} className="flex items-center justify-between gap-1">
                <span className="font-semibold tabular-nums">{p.label}</span>
                <span className="text-pencil">{p.desc}</span>
              </li>
            ))}
          </ul>
        )}
        {item.note && <p className="mt-2 text-[11.5px] text-pencil">{item.note}</p>}
      </PopoverContent>
    </Popover>
  );
}
