# Bổ sung ERD – 2 bảng theo dõi sức khỏe

Ngoài 9 bảng theo ERD gốc, ứng dụng thêm 2 bảng phục vụ chức năng theo dõi cân nặng và nước uống. Cả hai đều quan hệ N–1 với `NguoiDung` (xóa người dùng → xóa theo), mỗi người dùng tối đa 1 bản ghi mỗi ngày.

### NhatKyCanNang

| Cột | Kiểu (SQL Server) | Ràng buộc |
|---|---|---|
| Id | uniqueidentifier | PK |
| NguoiDungId | uniqueidentifier | FK → NguoiDung(Id), ON DELETE CASCADE |
| Ngay | date | UNIQUE (NguoiDungId, Ngay) |
| CanNang | decimal(5,2) | 10–150 kg (kiểm tra ở tầng ứng dụng) |
| GhiChu | nvarchar(200) | NULL |
| NgayTao, NgayCapNhat | datetimeoffset | |

### NhatKyNuocUong

| Cột | Kiểu (SQL Server) | Ràng buộc |
|---|---|---|
| Id | uniqueidentifier | PK |
| NguoiDungId | uniqueidentifier | FK → NguoiDung(Id), ON DELETE CASCADE |
| Ngay | date | UNIQUE (NguoiDungId, Ngay) |
| LuongMl | int | CHECK 0 ≤ LuongMl ≤ 10000 |
| NgayCapNhat | datetimeoffset | |

Migration: `ThemNhatKyCanNang`, `ThemNhatKyNuocUong` (đã gộp trong `database/schema.sql`).

## Cột bổ sung trên bảng của ERD gốc

| Bảng | Cột | Kiểu (SQL Server) | Ý nghĩa |
|---|---|---|---|
| TokenLamMoi | MaPhien | uniqueidentifier NOT NULL, index | Mã phiên đăng nhập, giữ nguyên qua các lần xoay vòng; đưa vào claim `ma_phien` của access token |
| TokenLamMoi | TokenThayTheId | uniqueidentifier NULL | Token được cấp thay thế khi token này được dùng để làm mới (khoảng ân hạn 30 giây chỉ áp dụng cho đúng token này) |
| LichSuNhanDienAI | DaHuy | bit NOT NULL, mặc định 0 | Bản nháp bị hủy/dọn: bữa nháp đã xóa, `BuaAnId` = NULL, lần nhận diện AI vẫn được giữ |

Migration: `ThemPhienDangNhapVaHuyNhanDienAI`.

Các chức năng chuỗi ngày, huy hiệu, lịch tháng, nhận xét tuần **không thêm bảng**: chúng được tính từ `BuaAn` và `TongHopDinhDuongNgay`.
