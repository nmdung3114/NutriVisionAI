---
paths:
  - "src/NutriVision.Domain/**/*.cs"
  - "src/NutriVision.Application/**/*.cs"
  - "src/NutriVision.Infrastructure/**/*.cs"
  - "src/NutriVision.Api/**/*.cs"
---

# Quy tắc backend (.NET 8, Clean Architecture)

## Tầng nào làm gì
- **Domain**: entity, value object (`NutritionValues`), hằng số (`Constants.cs`: `LoaiBuaAn`, `VaiTro`, `TrangThaiTaiKhoan`, `HanhDong`…), quy tắc thuần trong `Services/` (`HealthMetricsCalculator`, `NutritionCalculator`, `MacroTargets`, `StreakCalculator`, `WaterTarget`). Không I/O, không EF, không DI.
- **Application**: mỗi nghiệp vụ một thư mục `Modules/<TenModule>/` gồm DTO (record), validator (FluentValidation), `I<Ten>Service` + `<Ten>Service`. Đăng ký DI trong `Application/DependencyInjection.cs`.
- **Infrastructure**: hiện thực interface cổng (EF Core, AI client, email, lưu file, xuất báo cáo, seed). Đăng ký trong `Infrastructure/DependencyInjection.cs`.
- **Api**: controller mỏng kế thừa `ApiControllerBase`, chỉ gọi service và trả `Success(data, "thông báo")`. Không đặt logic nghiệp vụ trong controller.

## Quy ước bắt buộc
- Thời gian: dùng `AppClock` (`clock.UtcNow`, `clock.Today` theo giờ Việt Nam), **không** dùng `DateTime.Now`/`DateTime.UtcNow` trong nghiệp vụ. Lưu `DateTimeOffset` theo UTC, ngày (`DateOnly`) theo giờ VN.
- Người dùng hiện tại: `currentUser.RequireUserId()`. Mọi truy cập dữ liệu cá nhân phải kiểm tra quyền sở hữu → `ForbiddenException` (403); không tìm thấy hoặc đã xóa mềm → `NotFoundException` (404).
- Lỗi nghiệp vụ: ném `AppException(ErrorCodes.X, "thông báo tiếng Việt thân thiện", httpStatus)` hoặc các lớp con (`ValidationAppException.Single(field, msg)`, `ConflictException`…). Mã lỗi mới thêm vào `ErrorCodes` trong `Application/Common/AppExceptions.cs`. Không trả stack trace, không làm lộ email có tồn tại hay không.
- Validation đầu vào: FluentValidation, thông báo tiếng Việt, giới hạn rõ ràng (độ dài, khoảng giá trị). Validator được chạy tự động bởi `ValidationFilter`.
- Phản hồi luôn theo envelope `{success, message, code, data, errors}`; không tự dựng JSON khác.
- Bữa ăn: chỉ bữa `DaXacNhan && !DaXoa` được tính vào tổng hợp, dashboard, báo cáo. Thay đổi bữa đã xác nhận → gọi `dailySummary.RecomputeAsync(userId, ngay)` trong cùng transaction (`db.ExecuteInTransactionAsync`).
- Không bịa dinh dưỡng (BR-30): thiếu dữ liệu → `NUTRITION_DATA_MISSING`, không tự điền.
- Thao tác quan trọng ghi nhật ký qua `audit.Ghi(HanhDong.X, ...)`; thêm hằng mới vào `HanhDong` nếu cần.
- Số thập phân dinh dưỡng dùng `decimal`, làm tròn qua `NutritionValues.Round()`; định dạng số trong chuỗi hiển thị bằng `CultureInfo("vi-VN")`.
- Bí mật/cấu hình: lớp settings trong `Settings/`, đọc qua `IOptions<T>`; giá trị thật lấy từ biến môi trường hoặc user-secrets.
- Nullable bật: không dùng `!` để ép kiểu khi chưa chắc chắn.

## Khi thêm endpoint
Cập nhật `docs/api-contract.md`, viết integration test (xem rule `testing.md`), cập nhật client `src/nutrivision-web/lib/api/*.ts` và type trong `types/api.ts`.
