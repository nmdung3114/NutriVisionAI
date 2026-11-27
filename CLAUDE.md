# NutriVision AI – hướng dẫn cho Claude Code

Ứng dụng web minh họa của đồ án tốt nghiệp **"Xây dựng nền tảng dữ liệu cho hệ thống NutriVisionAI"** (Học viện Công nghệ Bưu chính Viễn thông – PTIT). Người dùng chụp ảnh bữa ăn → AI nhận diện → hiệu chỉnh → tính dinh dưỡng → theo dõi, báo cáo. Web là **nguồn dữ liệu** cho pipeline (dbt/Airflow) của nhóm nền tảng dữ liệu và **điểm cắm** cho dịch vụ AI của nhóm AI.

Ngôn ngữ làm việc: **tiếng Việt** (giao diện, thông báo lỗi, commit, tài liệu). Tên miền nghiệp vụ trong code là tiếng Việt không dấu (`BuaAn`, `ThanhPhanBuaAn`, `MucTieuCalo`); tên kỹ thuật là tiếng Anh (`Service`, `Validator`, `Dto`).

## Lệnh thường dùng

```bash
./setup.sh                       # cài toàn bộ package (dotnet tool restore, dotnet restore, npm ci)
./run_all.sh                     # bật SQL Server (Docker) + backend :5000 + frontend :3000
docker compose up -d --wait      # chỉ SQL Server
cd src/NutriVision.Api && dotnet run --launch-profile http          # backend + SQL Server
cd src/NutriVision.Api && dotnet run --launch-profile http-sqlite   # backend + SQLite (không cần Docker)
cd src/nutrivision-web && npm run dev                               # frontend

dotnet build NutriVision.sln
dotnet test NutriVision.sln                                         # unit + integration (SQLite tạm)
NV_TEST_SQLSERVER="Server=localhost,1433;User Id=sa;Password=NutriVision@2026;TrustServerCertificate=True" \
  dotnet test tests/NutriVision.IntegrationTests                    # integration trên SQL Server thật
cd src/nutrivision-web && npm run lint && npm run typecheck && npm test && npm run build
```
Tài khoản demo (chỉ Development): `user@nutrivision.ai / User@123`, `admin@nutrivision.ai / Admin@123`.

## Kiến trúc (bắt buộc giữ)

```
src/NutriVision.Domain          entity theo ERD, hằng số, quy tắc thuần (không phụ thuộc gì)
src/NutriVision.Application     use case theo module (Modules/<TenModule>/), DTO, validator, interface cổng
src/NutriVision.Infrastructure  EF Core, migration, JWT/BCrypt, AI client, email, lưu file, xuất PDF/CSV, seed
src/NutriVision.Api             controller mỏng, middleware, Program.cs
src/nutrivision-web             Next.js 15 + TypeScript + Tailwind v4 + shadcn/ui
tests/                          NutriVision.UnitTests, NutriVision.IntegrationTests
```
Phụ thuộc một chiều: `Api → Infrastructure → Application → Domain`. Application chỉ biết interface (`IApplicationDbContext`, `IVisionAiClient`, `IEmailSender`, `IFileStorage`…), không bao giờ tham chiếu Infrastructure.

Quy tắc chi tiết theo vùng code nằm trong `.claude/rules/` (tự nạp khi làm việc với file tương ứng). Quy trình nhiều bước nằm trong `.claude/skills/`.

## Nguyên tắc chung

1. **Không bịa dữ liệu.** Không tự sinh giá trị dinh dưỡng, không hardcode số liệu giả trong giao diện; dữ liệu demo chỉ qua seeder Development.
2. **Không làm hỏng hợp đồng với nhóm khác.** Đổi cột/bảng mà pipeline đọc → cập nhật `docs/pipeline-integration.md`; đổi request/response AI → cập nhật `docs/ai-integration.md`; đổi API → cập nhật `docs/api-contract.md`.
3. **Chỉ báo xong khi đã kiểm chứng**: build + test liên quan chạy qua; thay đổi giao diện phải chạy thật trên trình duyệt (xem skill `kiem-tra-truoc-commit`). Báo trung thực phần chưa kiểm chứng được.
4. **Bảo mật**: không commit bí mật (khóa API, mật khẩu thật, token). Bí mật dev dùng `dotnet user-secrets` hoặc biến môi trường. Mật khẩu `sa` trong `docker-compose.yml` chỉ dành cho máy dev.
5. Ưu tiên sửa nhỏ, đúng chỗ; không refactor lan rộng khi không được yêu cầu.

## Git

- Commit **tiếng Việt, ngắn gọn**, có tiền tố: `feat: thêm …`, `fix: sửa …`, `docs: …`, `chore: …`, `test: …`, `refactor: …`. Mỗi tính năng một commit, commit ngay khi tính năng chạy được.
- **Không đưa lên git**: `Tailieu/` (tài liệu đồ án), file cũ ở thư mục gốc (`NUTRIVISION-API-DOCUMENTATION.md`, `ke_hoach_*.md`, `nutrivision-*.html`, `schema.sql`, `seed.sql`), `docs/*.xlsx`, `mockup/`, `giaodien.html`, `App_Data/`, `.env*` (trừ `.env.local.example`).
- Nhánh làm việc: `feature/rebuild-modern-ui`. GitLab của khoa (`nutrivision-app`) chỉ nhận nhánh đã lọc sạch, xem skill `day-len-gitlab`. Không bao giờ `push --force` lên nhánh của người khác.
- Không tự push nếu người dùng chưa yêu cầu.
