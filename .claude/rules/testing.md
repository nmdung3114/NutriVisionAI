---
paths:
  - "tests/**"
  - "src/nutrivision-web/tests/**"
---

# Quy tắc kiểm thử

- **Unit test** (`tests/NutriVision.UnitTests`): mọi quy tắc thuần ở Domain và luật nghiệp vụ tách riêng (ví dụ `WeeklyInsightRules`, `StreakCalculator`, `FoodMatcher`, AI client với `StubHandler`). Dùng dữ liệu thật/ảnh thật trong `Fixtures/` khi kiểm tra định dạng file.
- **Integration test** (`tests/NutriVision.IntegrationTests`): mỗi endpoint mới có ít nhất một kịch bản chạy qua API thật (`ApiFactory` + `[Collection("api")]`). Dùng helper sẵn có: `NewVerifiedUser()`, `LoginAdmin()`, `Anonymous()`, `HabitTests.LogMeal(...)`, `ApiClient.Png()`, `Comp(...)`. AI giả qua `Factory.Vision.Next`, email giả qua `Factory.Email`.
- Kiểm tra cả nhánh lỗi: 400 validation, 401 chưa đăng nhập, 403 dữ liệu người khác, 404, 409 trạng thái sai.
- Ngày trong test tính theo giờ Việt Nam (`Asia/Ho_Chi_Minh`), không phụ thuộc giờ máy chạy test.
- Test mặc định chạy SQLite tạm; đặt `NV_TEST_SQLSERVER` để chạy trên SQL Server thật (tự tạo và xóa database `nv_test_<guid>`).
- **Vitest** (`src/nutrivision-web/tests/*.test.ts`): hàm thuần trong `lib/` (ngày, dinh dưỡng, mật khẩu, nhắc giờ ăn…).
- Test thất bại là thật cho đến khi chứng minh ngược lại: không sửa assertion cho khớp với code sai; nếu lỗi nằm ở script/test thì nói rõ.
- Tên test và chú thích viết bằng tiếng Việt hoặc tiếng Anh rõ nghĩa, mô tả hành vi (`Repeat_Copies_Components_To_Today_And_Updates_Dashboard`).
