/** Màu nhãn phân loại BMI theo token (tự đổi sáng/tối). */
export function bmiChip(v: number): string {
  if (v < 18.5) return "bg-water-soft text-info";
  if (v < 25) return "bg-leaf-soft text-leaf-deep";
  if (v < 30) return "bg-star-soft text-warn";
  return "bg-ptit-soft text-danger-strong";
}
