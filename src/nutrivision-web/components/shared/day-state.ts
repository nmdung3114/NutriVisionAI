import type { DayState } from "@/types/api";

/** Trạng thái ngày so với mục tiêu calo: nhãn, màu nét (hex cố định cho canvas/SVG) và lớp "chip" theo theme. */
export const STATE_META: Record<DayState, { label: string; color: string; bg: string }> = {
  Thieu: { label: "Còn thiếu", color: "#e2a92b", bg: "border-star/50 bg-star-soft text-warn" },
  DatChuan: { label: "Đạt chuẩn", color: "#3f8a4a", bg: "border-leaf/35 bg-leaf-soft text-leaf-deep" },
  Vuot: { label: "Vượt mục tiêu", color: "#c8102e", bg: "border-ptit/35 bg-ptit-soft text-ptit-deep" },
};
