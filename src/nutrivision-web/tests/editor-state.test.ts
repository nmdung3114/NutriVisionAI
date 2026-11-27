import { describe, expect, it } from "vitest";
import { rowFromComponent, rowNeedsData, rowToInput, validateState } from "@/features/meals/editor/editor-state";
import type { MealComponent } from "@/types/api";

const ZERO = { calo: 0, chatDam: 0, tinhBot: 0, chatBeo: 0, chatXo: 0 };

const comp = (over: Partial<MealComponent>): MealComponent => ({
  id: "c1",
  thucPhamThamChieuId: null,
  tenThanhPhan: "Nước lọc",
  khauPhan: 300,
  donViTinh: "ml",
  khoiLuongQuyDoiGram: 300,
  luongCalo: 0,
  luongChatDam: 0,
  luongTinhBot: 0,
  luongChatBeo: 0,
  luongChatXo: 0,
  thamChieu: null,
  dinhDuongTren100g: ZERO,
  thieuDuLieuDinhDuong: false,
  ...over,
});

describe("editor-state – thành phần nhập tay 0 kcal", () => {
  it("coi dinh dưỡng 0 đã lưu là dữ liệu hợp lệ và gửi lại dạng nhập tay", () => {
    const row = rowFromComponent(comp({}));
    expect(row.per100).toEqual(ZERO);
    expect(row.nhapTay).toBe(true);
    expect(rowNeedsData(row)).toBe(false);
    expect(rowToInput(row).nhapTay).toEqual({ caloTren100g: 0, chatDamTren100g: 0, tinhBotTren100g: 0, chatBeoTren100g: 0, chatXoTren100g: 0 });
    expect(validateState({ tenMonAn: "Nước", loaiBuaAn: "Trua", ngayAn: "2026-11-27", rows: [row] }).ok).toBe(true);
  });

  it("vẫn báo thiếu dữ liệu khi server đánh dấu thiếu (bản nháp AI chưa khớp)", () => {
    const row = rowFromComponent(comp({ dinhDuongTren100g: null, thieuDuLieuDinhDuong: true }));
    expect(rowNeedsData(row)).toBe(true);
    expect(validateState({ tenMonAn: "X", loaiBuaAn: "Trua", ngayAn: "2026-11-27", rows: [row] }).ok).toBe(false);
  });
});
