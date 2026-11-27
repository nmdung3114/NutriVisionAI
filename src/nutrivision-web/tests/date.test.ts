import { describe, expect, it } from "vitest";
import { addDays, daysInRange, validateDateRange, weekdayName, weekdayShort } from "@/lib/date";

describe("weekdayShort", () => {
  it("viết tắt đúng cả tuần (02/11/2026 là Thứ hai)", () => {
    const week = Array.from({ length: 7 }, (_, i) => addDays("2026-11-02", i));
    expect(week.map(weekdayShort)).toEqual(["T2", "T3", "T4", "T5", "T6", "T7", "CN"]);
    expect(week.map(weekdayName)).toEqual(["Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy", "Chủ nhật"]);
  });
});

describe("validateDateRange", () => {
  const today = "2026-11-27";
  it("chấp nhận khoảng hợp lệ, kể cả đúng 366 ngày và một ngày", () => {
    expect(validateDateRange("2026-11-01", "2026-11-27", 366, today)).toBeNull();
    expect(validateDateRange(today, today, 366, today)).toBeNull();
    expect(daysInRange("2025-11-27", "2026-11-27")).toBe(366);
    expect(validateDateRange("2025-11-27", today, 366, today)).toBeNull();
  });
  it("từ chối thiếu ngày, from > to, quá 366 ngày và ngày tương lai", () => {
    expect(validateDateRange("", today, 366, today)).toMatch(/chọn đủ/);
    expect(validateDateRange("2026-11-20", "2026-11-10", 366, today)).toMatch(/trước/);
    expect(validateDateRange("2025-11-26", today, 366, today)).toMatch(/366/);
    expect(validateDateRange("2026-11-20", "2026-11-28", 366, today)).toMatch(/tương lai/);
  });
});
