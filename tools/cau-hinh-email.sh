#!/usr/bin/env bash
# Cấu hình gửi email THẬT qua Gmail SMTP cho backend (môi trường Development).
# Thông tin lưu bằng "dotnet user-secrets" (~/.microsoft/usersecrets/…), KHÔNG nằm trong repo, không lên GitHub.
#   ./tools/cau-hinh-email.sh          → nhập Gmail + mật khẩu ứng dụng
#   ./tools/cau-hinh-email.sh --tat    → quay về chế độ giả lập (ghi email ra App_Data/outbox)
set -euo pipefail
API="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/src/NutriVision.Api"
set_secret() { dotnet user-secrets set "$1" "$2" --project "$API" >/dev/null; }

if [ "${1:-}" = "--tat" ]; then
  for k in Email:Provider Email:Host Email:Port Email:User Email:Password Email:FromAddress Email:UseStartTls; do
    dotnet user-secrets remove "$k" --project "$API" >/dev/null 2>&1 || true
  done
  echo "Đã tắt gửi email thật (quay về ghi ra App_Data/outbox). Khởi động lại backend để áp dụng."
  exit 0
fi

echo "Cần: Gmail đã bật xác minh 2 bước + mật khẩu ứng dụng 16 ký tự (https://myaccount.google.com/apppasswords)."
read -rp "Địa chỉ Gmail gửi đi: " GMAIL
[[ "$GMAIL" == *@* ]] || { echo "Email không hợp lệ"; exit 1; }
read -rsp "Mật khẩu ứng dụng (sẽ không hiện khi gõ): " APP_PW; echo
APP_PW="${APP_PW// /}"   # Google hiển thị theo nhóm 4 ký tự có dấu cách → bỏ dấu cách
[ ${#APP_PW} -eq 16 ] || { echo "Mật khẩu ứng dụng phải có 16 ký tự (hiện có ${#APP_PW})."; exit 1; }

set_secret Email:Provider Smtp
set_secret Email:Host smtp.gmail.com
set_secret Email:Port 587
set_secret Email:UseStartTls true
set_secret Email:User "$GMAIL"
set_secret Email:Password "$APP_PW"
set_secret Email:FromAddress "$GMAIL"
echo "Đã lưu cấu hình gửi email qua $GMAIL. Khởi động lại backend để áp dụng."
