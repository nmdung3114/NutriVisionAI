---
name: them-tinh-nang
description: Quy trình thêm một tính năng end-to-end cho NutriVision (domain → service → API → test → frontend → tài liệu → commit). Dùng khi người dùng yêu cầu thêm/mở rộng chức năng có cả backend và giao diện.
---

# Thêm tính năng end-to-end

Làm theo thứ tự, mỗi bước xong mới sang bước sau.

1. **Đọc yêu cầu và tài liệu**: tìm UC/FR/BR/AC liên quan trong `Tailieu/` (chỉ đọc, không commit thư mục này). Ghi rõ giả định nếu tài liệu thiếu hoặc mâu thuẫn.
2. **Domain** (nếu có quy tắc thuần): thêm vào `src/NutriVision.Domain/Services/` + unit test.
3. **Schema** (nếu cần bảng/cột): làm theo skill `them-migration`.
4. **Application**: `Modules/<TenModule>/` – DTO (record), validator FluentValidation (thông báo tiếng Việt), service + interface; đăng ký DI.
5. **API**: endpoint trong controller phù hợp (mỏng, `Success(...)`), cập nhật `docs/api-contract.md`.
6. **Integration test**: luồng chính + lỗi 400/401/403/404 (xem rule `testing.md`). Chạy `dotnet test` liên quan đến khi qua.
7. **Frontend**: type trong `types/api.ts` → hàm trong `lib/api/*.ts` → hook + khóa `qk` trong `hooks/use-api.ts` → component trong `features/…` → invalidate cache sau khi ghi.
8. **Kiểm chứng**: skill `kiem-tra-truoc-commit` (bao gồm chạy thật trên trình duyệt, sáng/tối, desktop/mobile).
9. **Hợp đồng với nhóm khác**: nếu đụng dữ liệu pipeline đọc → cập nhật `docs/pipeline-integration.md`; đụng AI → `docs/ai-integration.md`.
10. **Commit** ngắn gọn tiếng Việt: `feat: thêm <tính năng>` (kèm dòng Co-Authored-By theo quy định của phiên). Không push nếu chưa được yêu cầu.
