import type { LoaiBuaAn } from "@/types/api";

export const MEAL_TYPES: { value: LoaiBuaAn; label: string; short: string; emoji: string }[] = [
  { value: "Sang", label: "Bữa sáng", short: "Sáng", emoji: "🌅" },
  { value: "Trua", label: "Bữa trưa", short: "Trưa", emoji: "☀️" },
  { value: "Toi", label: "Bữa tối", short: "Tối", emoji: "🌙" },
  { value: "Phu", label: "Bữa phụ", short: "Phụ", emoji: "🍎" },
];

/**
 * Màu nhận diện từng loại bữa theo phong cách "sổ tay" (màu phẳng, không gradient):
 * sáng cam, trưa xanh lá, tối xanh chàm, phụ hồng. Viết đầy đủ tên class để Tailwind quét được.
 */
export const MEAL_THEME: Record<LoaiBuaAn, { tint: string; soft: string; text: string; border: string; dot: string; solid: string; hex: string }> = {
  Sang: {
    tint: "bg-[#fdebd6]/60 dark:bg-[#e8963b]/12",
    soft: "bg-[#fdebd6] dark:bg-[#e8963b]/18",
    text: "text-[#9a5512] dark:text-[#f3b877]",
    border: "border-[#f4d3ad] dark:border-[#e8963b]/45",
    dot: "bg-[#e8963b]",
    solid: "bg-[#e8963b] text-white shadow-[0_3px_0_#b86a1c]",
    hex: "#e8963b",
  },
  Trua: {
    tint: "bg-leaf-soft/70",
    soft: "bg-leaf-soft",
    text: "text-leaf-deep",
    border: "border-[#cfe3bb] dark:border-leaf/45",
    dot: "bg-leaf",
    solid: "bg-[#3f8a4a] text-white shadow-[0_3px_0_#23592f]",
    hex: "#3f8a4a",
  },
  Toi: {
    tint: "bg-[#e3e7f8]/60 dark:bg-[#5b6fc4]/14",
    soft: "bg-[#e3e7f8] dark:bg-[#5b6fc4]/20",
    text: "text-[#3c4c9c] dark:text-[#b4bdf5]",
    border: "border-[#cbd2f0] dark:border-[#5b6fc4]/50",
    dot: "bg-[#5b6fc4]",
    solid: "bg-[#5b6fc4] text-white shadow-[0_3px_0_#3c4c9c]",
    hex: "#5b6fc4",
  },
  Phu: {
    tint: "bg-[#fbe2e8]/60 dark:bg-[#d1607a]/14",
    soft: "bg-[#fbe2e8] dark:bg-[#d1607a]/20",
    text: "text-[#a33a55] dark:text-[#f2a3b5]",
    border: "border-[#f2c9d3] dark:border-[#d1607a]/50",
    dot: "bg-[#d1607a]",
    solid: "bg-[#d1607a] text-white shadow-[0_3px_0_#a33a55]",
    hex: "#d1607a",
  },
};

export function mealTheme(v: LoaiBuaAn | string) {
  return isMealType(v) ? MEAL_THEME[v] : MEAL_THEME.Phu;
}

export function mealTypeEmoji(v: LoaiBuaAn | string): string {
  return MEAL_TYPES.find((m) => m.value === v)?.emoji ?? "🍽️";
}

export function mealTypeLabel(v: LoaiBuaAn | string): string {
  return MEAL_TYPES.find((m) => m.value === v)?.label ?? String(v);
}

/** Gợi ý loại bữa theo giờ: 6–9h Sáng, 11–13h Trưa, 18–20h Tối, còn lại Phụ. */
export function mealTypeByHour(hour: number): LoaiBuaAn {
  if (hour >= 6 && hour < 10) return "Sang";
  if (hour >= 11 && hour < 14) return "Trua";
  if (hour >= 18 && hour < 21) return "Toi";
  return "Phu";
}

export function isMealType(v: string | null | undefined): v is LoaiBuaAn {
  return v === "Sang" || v === "Trua" || v === "Toi" || v === "Phu";
}

export const MACRO_COLORS = {
  calo: "#3f8a4a",
  chatDam: "#e8743b",
  tinhBot: "#e2a92b",
  chatBeo: "#4a86d6",
  chatXo: "#8a63c9",
} as const;

export const fmt = (n: number | null | undefined, digits = 0): string =>
  n === null || n === undefined || Number.isNaN(n)
    ? "–"
    : n.toLocaleString("vi-VN", { maximumFractionDigits: digits, minimumFractionDigits: 0 });
