# Bổ sung ERD – 2 bảng theo dõi sức khỏe

Ngoài 9 bảng theo ERD gốc, ứng dụng thêm 2 bảng phục vụ chức năng theo dõi cân nặng và nước uống. Cả hai đều quan hệ N–1 với `nguoi_dung` (xóa người dùng → xóa theo), mỗi người dùng tối đa 1 bản ghi mỗi ngày.

### nhat_ky_can_nang

| Cột | Kiểu (PostgreSQL) | Ràng buộc |
|---|---|---|
| id | uuid | PK |
| nguoi_dung_id | uuid | FK → nguoi_dung(id), ON DELETE CASCADE |
| ngay | date | UNIQUE (nguoi_dung_id, ngay) |
| can_nang | numeric(5,2) | 10–150 kg (kiểm tra ở tầng ứng dụng) |
| ghi_chu | varchar(200) | NULL |
| ngay_tao, ngay_cap_nhat | timestamptz | |

### nhat_ky_nuoc_uong

| Cột | Kiểu (PostgreSQL) | Ràng buộc |
|---|---|---|
| id | uuid | PK |
| nguoi_dung_id | uuid | FK → nguoi_dung(id), ON DELETE CASCADE |
| ngay | date | UNIQUE (nguoi_dung_id, ngay) |
| luong_ml | integer | CHECK 0 ≤ luong_ml ≤ 10000 |
| ngay_cap_nhat | timestamptz | |

Migration: `KhoiTao` (toàn bộ schema PostgreSQL, xem `database/schema.sql`).

## Cột bổ sung trên bảng của ERD gốc

| Bảng | Cột | Kiểu (PostgreSQL) | Ý nghĩa |
|---|---|---|---|
| token_lam_moi | ma_phien | uuid NOT NULL, index | Mã phiên đăng nhập, giữ nguyên qua các lần xoay vòng; đưa vào claim `ma_phien` của access token |
| token_lam_moi | token_thay_the_id | uuid NULL | Token được cấp thay thế khi token này được dùng để làm mới (khoảng ân hạn 30 giây chỉ áp dụng cho đúng token này) |
| lich_su_nhan_dien_ai | da_huy | boolean NOT NULL, mặc định false | Bản nháp bị hủy/dọn: bữa nháp đã xóa, `bua_an_id` = NULL, lần nhận diện AI vẫn được giữ |

Migration: `KhoiTao`.

Các chức năng chuỗi ngày và lịch tháng **không thêm bảng**: chúng được tính từ `bua_an` và `tong_hop_dinh_duong_ngay`.
