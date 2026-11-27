---
paths:
  - "src/NutriVision.Infrastructure/Persistence/**"
  - "src/NutriVision.Domain/Entities/**"
  - "database/**"
  - "docker-compose.yml"
---

# Quy tắc cơ sở dữ liệu

- CSDL chính là **SQL Server 2022** (Docker, `NutriVisionDb`). SQLite chỉ dùng cho máy không có Docker (`http-sqlite`) và cho integration test.
- Thay đổi schema **luôn qua migration EF Core** (xem skill `them-migration`), sau đó sinh lại `database/schema.sql` (idempotent). Không sửa tay migration đã có.
- Cấu hình entity trong `Persistence/Configurations/EntityConfigurations.cs`: tên bảng tiếng Việt số ít (`ToTable("BuaAn")`), `HasPrecision` cho mọi cột `decimal`, `HasMaxLength` cho chuỗi, index cho cột lọc thường xuyên, FK `OnDelete(Cascade)` theo người dùng.
- Cột mới NOT NULL phải có giá trị mặc định hợp lý cho dữ liệu cũ (thêm `migrationBuilder.Sql(...)` để backfill nếu cần, ví dụ `NgayCapNhat = NgayTao`).
- Bảng mà pipeline nạp tăng dần phải có `NgayCapNhat` (UTC) được cập nhật mỗi lần sửa. Không xóa cứng dữ liệu nghiệp vụ; dùng cờ (`DaXoa`, `DangHoatDong`).
- Không đổi tên/xóa cột mà `docs/pipeline-integration.md` hoặc `database/pipeline-access.sql` đang dùng nếu chưa cập nhật hai file đó và báo cho người dùng.
- `SqliteSchemaUpgrader` chỉ tự thêm bảng/cột mới cho CSDL dev; đổi kiểu hoặc xóa cột thì phải tạo lại CSDL dev.
- Seed: thực phẩm tham chiếu (`FoodSeedData`) và dữ liệu demo (`DemoHistorySeeder`, chỉ Development, chỉ tài khoản demo). Không seed dữ liệu demo ở production.
