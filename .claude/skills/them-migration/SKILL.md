---
name: them-migration
description: Thêm hoặc đổi bảng/cột CSDL bằng migration EF Core cho NutriVision, sinh lại database/schema.sql và kiểm tra trên PostgreSQL thật. Dùng khi sửa entity hoặc cấu hình EF.
---

# Thêm migration

1. Sửa entity trong `src/NutriVision.Domain/Entities/` và cấu hình trong `src/NutriVision.Infrastructure/Persistence/Configurations/EntityConfigurations.cs` (tên bảng tiếng Việt, `HasPrecision`, `HasMaxLength`, index, FK cascade). Bảng mới: thêm `DbSet` vào `IApplicationDbContext` và `ApplicationDbContext`.
2. Build: `dotnet build NutriVision.sln`.
3. Tạo migration (tên tiếng Việt không dấu, mô tả thay đổi):
   ```bash
   dotnet ef migrations add ThemTenThayDoi --project src/NutriVision.Infrastructure \
     --startup-project src/NutriVision.Infrastructure --output-dir Persistence/Migrations
   ```
4. Đọc file migration vừa sinh. Cột NOT NULL thêm vào bảng có dữ liệu → bổ sung `migrationBuilder.Sql(...)` để backfill giá trị hợp lý.
5. Sinh lại script PostgreSQL:
   ```bash
   dotnet ef migrations script --idempotent --project src/NutriVision.Infrastructure \
     --startup-project src/NutriVision.Infrastructure -o database/schema.sql
   ```
6. Kiểm chứng trên PostgreSQL thật: `docker compose up -d --wait`, khởi động lại backend (migration tự áp dụng), kiểm tra bằng
   `docker exec nutrivision-postgres psql -U nutrivision -d nutrivision -c 'SELECT "MigrationId" FROM ef_migrations_history'` và `\d <tên_bảng>` để xem cột.
7. Chạy integration test trên cả SQLite và PostgreSQL (`NV_TEST_POSTGRES=...`).
8. Nếu bảng/cột liên quan pipeline: cập nhật `docs/pipeline-integration.md` (và `database/pipeline-access.sql` nếu đổi quyền), `docs/erd-bo-sung.md` nếu là bảng ngoài ERD gốc.
9. Commit: `feat: thêm <bảng/cột> …` gồm entity, cấu hình, migration, `database/schema.sql`, test.
