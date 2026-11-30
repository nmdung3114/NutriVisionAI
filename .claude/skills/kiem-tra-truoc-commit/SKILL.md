---
name: kiem-tra-truoc-commit
description: Danh sách kiểm tra bắt buộc trước khi commit hoặc báo "xong" ở NutriVision – build, test backend/frontend, lint, typecheck và kiểm tra giao diện thật trên trình duyệt.
---

# Kiểm tra trước commit

Chạy phần liên quan tới thay đổi; thay đổi lớn thì chạy hết. Bộ nhớ máy có hạn → chạy `dotnet test` ở nền nếu cần.

## Backend
```bash
dotnet build NutriVision.sln                      # 0 lỗi, không thêm cảnh báo mới
dotnet test NutriVision.sln                       # unit + integration
# đổi schema hoặc truy vấn có thể khác giữa PostgreSQL và SQLite:
NV_TEST_POSTGRES="Host=localhost;Port=5433;Username=nutrivision;Password=NutriVision@2026" \
  dotnet test tests/NutriVision.IntegrationTests
```

## Frontend
```bash
cd src/nutrivision-web
npm run lint && npm run typecheck && npm test
npm run build                                     # trước khi bàn giao
```

## Giao diện (bắt buộc khi đổi UI)
- Chạy backend + frontend thật, đăng nhập `user@nutrivision.ai / User@123`.
- Chụp màn hình bằng trình duyệt headless (playwright-core + `/usr/bin/google-chrome`) ở **sáng và tối**, **1366 px và 400 px**; xem ảnh, kiểm tra console không có lỗi.
- Kiểm tra trạng thái tải, rỗng, lỗi của màn hình đã đổi.

## Trước khi commit
- `git status`: không có file bí mật, `Tailieu/`, `docs/*.xlsx`, `mockup/`, `App_Data/`.
- Message tiếng Việt ngắn gọn có tiền tố (`feat:`, `fix:`, …).
- Báo trung thực phần chưa kiểm chứng được (ví dụ: chưa có khóa AI thật, chưa thử trên Windows).
