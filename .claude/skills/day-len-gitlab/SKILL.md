---
name: day-len-gitlab
description: Đẩy code NutriVision lên GitLab của khoa (remote nutrivision-app) bằng nhánh đã lọc sạch tài liệu và bí mật, không force-push. Dùng khi người dùng yêu cầu đẩy/cập nhật code lên GitLab.
---

# Đẩy lên GitLab (nutrivision-app)

Nhánh làm việc `feature/rebuild-modern-ui` có lịch sử chứa tài liệu đồ án và một khóa JWT cũ → **không bao giờ đẩy trực tiếp**. Chỉ đẩy nhánh lọc `gitlab-sach` (ghép lên `nutrivision-app/main` thành `gitlab-push`).

1. Cây làm việc sạch, đã commit, test qua.
2. Dựng lại nhánh lọc từ nhánh làm việc:
   ```bash
   git branch -f gitlab-sach feature/rebuild-modern-ui
   FILTER_BRANCH_SQUELCH_WARNING=1 git filter-branch -f --prune-empty --index-filter \
     'git rm -r -q --cached --ignore-unmatch -- Tailieu NUTRIVISION-API-DOCUMENTATION.md ke_hoach_thuc_hien_do_an.md ke_hoach_trien_khai_web.md nutrivision-dashboard-reference.html nutrivision-demo.html schema.sql seed.sql docs/tai-lieu-man-hinh-NutriVisionAI.xlsx mockup giaodien.html' \
     -- gitlab-sach
   # Xóa khóa JWT cũ trong commit đầu tiên – mẫu regex, KHÔNG ghi nguyên văn khóa vào repo.
   FILTER_BRANCH_SQUELCH_WARNING=1 git filter-branch -f --tree-filter \
     "grep -rlIE 'NutriVisionAI_Super[A-Za-z]+Key_2026' . 2>/dev/null | xargs -r sed -i -E 's/NutriVisionAI_Super[A-Za-z]+Key_2026_[A-Za-z_]+!?/REDACTED-khoa-bi-mat-da-bi-xoa-khoi-lich-su/g'" \
     -- gitlab-sach
   git update-ref -d refs/original/refs/heads/gitlab-sach
   ```
3. Kiểm tra (đều phải rỗng):
   ```bash
   git log gitlab-sach --name-only --pretty=format: | grep -E '^(Tailieu/|NUTRIVISION-API|ke_hoach|nutrivision-(demo|dashboard)|schema\.sql$|seed\.sql$|mockup/|giaodien\.html$)|\.xlsx$'
   git log gitlab-sach -G'SuperSecretSecurity[K]ey_2026_Enterprise' --oneline   # [K] để lệnh không tự khớp chính nó
   git diff --stat feature/rebuild-modern-ui gitlab-sach   # chỉ khác các file bị loại
   ```
   Quét thêm khóa: `git log gitlab-sach -p | grep -E 'AI[z]a|glp[a]t-|gh[p]_|BEGIN .*PRIVATE [K]EY'` (ký tự trong [] để lệnh không tự khớp chính nó).
4. Lấy `main` trên GitLab và ghép (không ghi đè lịch sử người khác):
   ```bash
   git fetch nutrivision-app main
   ```
   Lịch sử `gitlab-sach` bị viết lại mỗi lần lọc → tạo commit ghép mới có cây của `gitlab-sach`, cha là `nutrivision-app/main` và `gitlab-sach` (không cần checkout, nhánh làm việc giữ nguyên):
   ```bash
   M=$(git commit-tree 'gitlab-sach^{tree}' -p nutrivision-app/main -p gitlab-sach -m "chore: cập nhật code từ nhánh phát triển")
   git branch -f gitlab-push $M
   ```
5. Đẩy **không force**: `git push nutrivision-app gitlab-push:main`. Bị từ chối → fetch lại và lặp bước 4, không dùng `--force`.
6. Xác thực: máy không lưu thông tin đăng nhập GitLab. Người dùng tự nhập token (quyền `write_repository`) khi git hỏi mật khẩu; **không yêu cầu dán token vào chat**. Nếu người dùng vẫn đưa token, chỉ dùng tạm qua `GIT_ASKPASS` trong một lệnh, không ghi vào remote/config/file, và nhắc họ thu hồi token.
7. Sau khi đẩy: `git ls-remote nutrivision-app` khớp `gitlab-push`; kiểm tra lại cây trên remote không có file bị loại.
