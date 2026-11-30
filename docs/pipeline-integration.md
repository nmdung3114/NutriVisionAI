# Tích hợp Nền tảng dữ liệu (pipeline) với web NutriVision AI

Tài liệu cho nhóm làm pipeline (dbt / Astronomer Cosmos / Airflow / Superset): đọc dữ liệu nào, đọc thế nào cho đúng, ghi vào đâu.
Nguồn dữ liệu là **PostgreSQL** của web (database `nutrivision`, schema `public`); schema tạo bởi migration EF Core (`database/schema.sql`).
Tên bảng/cột là **chữ thường + gạch dưới** (`bua_an.tong_calo`), viết SQL không cần ngoặc kép.

## 1. Kết nối và quyền

- Tài khoản riêng `nutrivision_pipeline`, tạo bằng `database/pipeline-access.sql` (quyền tối thiểu). Mật khẩu nên lưu trong Vault.
  - **Đọc** mọi bảng `public` trừ bí mật (`token_lam_moi`, cột mật khẩu/token của `nguoi_dung` – quyền theo cột).
  - **Ghi** duy nhất `public.thuc_pham_tham_chieu` (thêm/sửa, không xóa).
  - **Toàn quyền** trong schema `staging`, `marts` (đầu ra của dbt). Không tạo bảng trong `public`: schema `public` do migration của web quản lý.
- Kết nối mẫu (dbt-postgres / psycopg): `host=<host> port=5433 dbname=nutrivision user=nutrivision_pipeline password=<từ Vault>` (máy dev: cổng 5433 của container Docker `nutrivision-postgres`).

## 2. Quy ước dữ liệu quan trọng

- **Thời điểm** (`timestamptz`): lưu theo **UTC**. **Ngày** (`date`, vd `ngay_an`, `ngay`): là ngày theo giờ Việt Nam (Asia/Ho_Chi_Minh).
- **Id**: `uuid`, không phải số tăng dần → không dùng Id làm mốc nạp tăng dần.
- **Bữa ăn hợp lệ** = `bua_an.da_xac_nhan = true AND bua_an.da_xoa = false`. Bản nháp (`da_xac_nhan = false`) là kết quả AI chưa được người dùng chốt; bữa đã xóa là **xóa mềm** (`da_xoa = true`), vẫn còn trong DB.
- **Giá trị liệt kê**:
  - `bua_an.loai_bua_an`: `Sang`, `Trua`, `Toi`, `Phu`
  - `nguoi_dung.trang_thai`: `PENDING`, `ACTIVE`, `LOCKED` · `nguoi_dung.vai_tro`: `USER`, `ADMIN`
  - `ho_so_nguoi_dung.gioi_tinh`: `Nam`, `Nu` · `muc_do_van_dong`: `ItVanDong`, `VanDongNhe`, `VuaPhai`, `NangDong`, `RatNangDong`
- **Đơn vị**: năng lượng kcal, khối lượng gram, cân nặng kg, chiều cao cm, nước ml. Giá trị `..._tren_100g` là trên 100 g.

## 3. Bảng nguồn và cách nạp tăng dần (incremental)

| Bảng | Nội dung | Cột mốc (watermark) | Lưu ý khi nạp |
|---|---|---|---|
| `bua_an` | Bữa ăn, tổng dinh dưỡng đã chốt | `ngay_cap_nhat` | Lọc `da_xac_nhan = true`; giữ cờ `da_xoa` để loại bữa đã xóa |
| `thanh_phan_bua_an` | Thành phần từng bữa | *không có* → theo `bua_an.ngay_cap_nhat` | Khi bữa được sửa, **thành phần cũ bị xóa hẳn và thay mới** → với mỗi `bua_an_id` thay đổi, nạp lại toàn bộ thành phần của bữa đó (delete + insert) |
| `lich_su_nhan_dien_ai` | Kết quả AI gốc vs người dùng chốt | `ngay_cap_nhat` | Được cập nhật khi người dùng xác nhận/sửa/hoàn tác/hủy nháp. **Không bị xóa** khi bản nháp bị hủy hoặc bị dọn: `da_huy = true`, `bua_an_id = NULL` (ảnh đã xóa, `duong_dan_hinh_anh` chỉ còn giá trị lịch sử) |
| `tong_hop_dinh_duong_ngay` | Tổng dinh dưỡng theo ngày (chỉ bữa hợp lệ) | `ngay_cap_nhat` | Khóa tự nhiên (`nguoi_dung_id`, `ngay`). `muc_tieu_calo_ngay` là mục tiêu **lịch sử** của ngày: lấy từ hồ sơ khi dòng được tạo lần đầu; chỉ mục tiêu của **hôm nay** đi theo khi người dùng đổi hồ sơ/cân nặng; sửa bữa của ngày cũ không ghi đè. Ngày bị xóa hết bữa **không bị xóa dòng**: các tổng về 0, `so_bua_an_da_ghi = 0`, `ngay_cap_nhat` cập nhật → mart coi `so_bua_an_da_ghi = 0` là ngày chưa ghi |
| `nhat_ky_can_nang`, `nhat_ky_nuoc_uong` | Cân nặng, nước uống theo ngày | `ngay_cap_nhat` | Khóa tự nhiên (`nguoi_dung_id`, `ngay`); bản ghi cân nặng có thể bị người dùng xóa hẳn. Sửa cân nặng ở Hồ sơ cũng ghi (upsert) bản ghi cân nặng của hôm nay |
| `nguoi_dung`, `ho_so_nguoi_dung` | Người dùng, thể trạng, mục tiêu calo | `ngay_cap_nhat` | Không đọc cột bí mật (không được cấp quyền) |
| `thuc_pham_tham_chieu` | Thực phẩm tham chiếu | – | Pipeline **ghi** bảng này (mục 5) |
| `nhat_ky_he_thong` | Nhật ký hệ thống (audit) | `ngay_tao` | Chỉ thêm, không sửa |

**Xóa cứng** chỉ xảy ra với: bản nháp `bua_an` bị hủy hoặc bỏ dở quá 24 giờ (job dọn của web; dòng `lich_su_nhan_dien_ai` liên quan được **giữ lại** với `da_huy = true`), thành phần bữa ăn khi bữa được sửa, bản ghi cân nặng. Nếu cần đối soát tuyệt đối, chạy định kỳ một lần nạp toàn bộ (full refresh) cho các bảng này.

## 4. Đánh giá độ chính xác AI

`lich_su_nhan_dien_ai` mỗi dòng = một lần quét ảnh:

| Cột | Ý nghĩa |
|---|---|
| `ten_mon_ai_doan` | Tên món AI đoán (NULL nếu AI lỗi / không nhận diện được) |
| `ten_mon_nguoi_dung_chot` | Tên món người dùng chốt khi xác nhận |
| `nguoi_dung_co_sua` | `true` nếu người dùng đã sửa tên hoặc thành phần so với AI |
| `do_tin_cay` | Độ tin cậy AI tự báo (0–1) |
| `thoi_gian_xu_ly_ms` | Thời gian AI xử lý |
| `phan_hoi_ai_goc` | JSON kết quả AI **đã chuẩn hóa** (trước khi người dùng sửa), xem bên dưới |
| `bua_an_id` | Bữa tương ứng → so với `thanh_phan_bua_an` người dùng chốt. NULL khi bản nháp đã bị hủy/dọn |
| `da_huy` | `true` nếu người dùng hủy bản nháp (hoặc nháp bị dọn sau 24 giờ) – AI đã chạy nhưng kết quả bị bỏ |

```json
{ "tenMonAn": "Phở bò tái nạm", "doTinCay": 0.91,
  "thanhPhan": [ { "tenThanhPhan": "Phở bò tái nạm", "khauPhan": 480, "donViTinh": "g", "khoiLuongGram": 480,
                   "thucPhamThamChieuId": "…guid hoặc null nếu không khớp bảng tham chiếu…" } ] }
```

Ví dụ chỉ số cho mart (PostgreSQL):
```sql
SELECT (l.ngay_tao AT TIME ZONE 'Asia/Ho_Chi_Minh')::date                       AS ngay,
       COUNT(*)                                                                  AS so_lan_quet,
       AVG(CASE WHEN l.ten_mon_ai_doan IS NULL THEN 1.0 ELSE 0 END)              AS ty_le_ai_that_bai,
       AVG(CASE WHEN b.da_xac_nhan AND NOT l.nguoi_dung_co_sua THEN 1.0 ELSE 0 END) AS ty_le_giu_nguyen_ket_qua_ai,
       AVG(CASE WHEN l.da_huy THEN 1.0 ELSE 0 END)                               AS ty_le_bo_ket_qua_ai,
       AVG(l.do_tin_cay::float)                                                  AS do_tin_cay_tb,
       AVG(l.thoi_gian_xu_ly_ms::float)                                          AS thoi_gian_xu_ly_tb_ms
FROM public.lich_su_nhan_dien_ai l
LEFT JOIN public.bua_an b ON b.id = l.bua_an_id
GROUP BY 1;
```
Sai số khối lượng / thành phần thêm-bớt: tách mảng `thanhPhan` bằng `jsonb_array_elements(phan_hoi_ai_goc::jsonb -> 'thanhPhan')` rồi so với `thanh_phan_bua_an` cùng `bua_an_id`.

## 5. Pipeline ghi dữ liệu thực phẩm vào `thuc_pham_tham_chieu`

| Cột | Bắt buộc | Quy tắc |
|---|---|---|
| `id` | ✔ | uuid mới khi thêm (`gen_random_uuid()`), **không đổi** khi cập nhật |
| `ma_thuc_pham` | ✔ | Khóa nghiệp vụ, duy nhất, ≤ 50 ký tự (vd `PHO_BO`) → **upsert theo cột này** (`INSERT … ON CONFLICT (ma_thuc_pham) DO UPDATE`) |
| `ten_thuc_pham` | ✔ | Tên tiếng Việt có dấu, ≤ 200 ký tự (web tìm kiếm không dấu tự động) |
| `nhom_thuc_pham` | ✔ | ≤ 100 ký tự |
| `don_vi_chuan`, `khoi_luong_chuan` | ✔ | Đơn vị khẩu phần chuẩn (vd `tô`) và số gram của 1 đơn vị đó |
| `calo_tren_100g`, `chat_dam_tren_100g`, `tinh_bot_tren_100g`, `chat_beo_tren_100g`, `chat_xo_tren_100g` | ✔ | Giá trị trên 100 g, ≥ 0; calo ≤ 900, các chất ≤ 100 |
| `dang_hoat_dong` | ✔ | `true` = dùng; món ngừng cung cấp → đặt `false`, **không xóa** (bữa ăn cũ đang tham chiếu) |

- Web đọc danh mục qua cache 10 phút → dữ liệu mới xuất hiện trên web tối đa sau 10 phút, không cần khởi động lại.
- Khi pipeline đã cung cấp dữ liệu thật, tắt dữ liệu mẫu 110 món của web: `Database__SeedFoods=false`.
- Đề xuất dbt test cho bảng này: `unique`/`not_null` trên `ma_thuc_pham`, `accepted_range` cho các cột dinh dưỡng, tổng năng lượng ước tính (4·đạm + 4·bột + 9·béo) lệch calo không quá ~20%.

## 6. Phụ lục: cột của các bảng (PostgreSQL)

Sinh từ `information_schema` của CSDL sau migration (thứ tự cột như trong bảng).

### nguoi_dung

| Cột | Kiểu PostgreSQL |
|---|---|
| id | `uuid NOT NULL` |
| email | `character varying(256) NOT NULL` |
| email_da_xac_thuc | `boolean NOT NULL` |
| mat_khau_hash | `text NOT NULL` |
| ho_ten | `character varying(100) NOT NULL` |
| trang_thai | `character varying(30) NOT NULL` |
| vai_tro | `character varying(30) NOT NULL` |
| so_lan_dang_nhap_sai | `integer NOT NULL` |
| thoi_gian_het_han_khoa | `timestamp with time zone NULL` |
| token_xac_thuc_email | `character varying(128) NULL` |
| thoi_gian_het_han_xac_thuc | `timestamp with time zone NULL` |
| token_dat_lai_mat_khau | `character varying(128) NULL` |
| thoi_gian_het_han_dat_lai | `timestamp with time zone NULL` |
| ngay_tao | `timestamp with time zone NOT NULL` |
| ngay_cap_nhat | `timestamp with time zone NOT NULL` |

### ho_so_nguoi_dung

| Cột | Kiểu PostgreSQL |
|---|---|
| id | `uuid NOT NULL` |
| nguoi_dung_id | `uuid NOT NULL` |
| ngay_sinh | `date NOT NULL` |
| gioi_tinh | `character varying(10) NOT NULL` |
| chieu_cao | `numeric(5,2) NOT NULL` |
| can_nang | `numeric(5,2) NOT NULL` |
| muc_do_van_dong | `character varying(30) NOT NULL` |
| chi_so_bmi | `numeric(4,2) NOT NULL` |
| chi_so_bmr | `numeric(6,2) NOT NULL` |
| chi_so_tdee | `numeric(6,2) NOT NULL` |
| muc_tieu_calo | `numeric(6,2) NOT NULL` |
| duong_dan_anh_dai_dien | `character varying(500) NULL` |
| ngay_cap_nhat | `timestamp with time zone NOT NULL` |

### token_lam_moi

| Cột | Kiểu PostgreSQL |
|---|---|
| id | `uuid NOT NULL` |
| nguoi_dung_id | `uuid NOT NULL` |
| ma_token | `character varying(500) NOT NULL` |
| thoi_gian_het_han | `timestamp with time zone NOT NULL` |
| da_su_dung | `boolean NOT NULL` |
| da_thu_hoi | `boolean NOT NULL` |
| ngay_tao | `timestamp with time zone NOT NULL` |
| ma_phien | `uuid NOT NULL` |
| token_thay_the_id | `uuid NULL` |

### thuc_pham_tham_chieu

| Cột | Kiểu PostgreSQL |
|---|---|
| id | `uuid NOT NULL` |
| ma_thuc_pham | `character varying(50) NOT NULL` |
| ten_thuc_pham | `character varying(200) NOT NULL` |
| nhom_thuc_pham | `character varying(100) NOT NULL` |
| don_vi_chuan | `character varying(50) NOT NULL` |
| khoi_luong_chuan | `numeric(6,2) NOT NULL` |
| calo_tren_100g | `numeric(6,2) NOT NULL` |
| chat_dam_tren_100g | `numeric(6,2) NOT NULL` |
| tinh_bot_tren_100g | `numeric(6,2) NOT NULL` |
| chat_beo_tren_100g | `numeric(6,2) NOT NULL` |
| chat_xo_tren_100g | `numeric(6,2) NOT NULL` |
| dang_hoat_dong | `boolean NOT NULL` |

### bua_an

| Cột | Kiểu PostgreSQL |
|---|---|
| id | `uuid NOT NULL` |
| nguoi_dung_id | `uuid NOT NULL` |
| loai_bua_an | `character varying(20) NOT NULL` |
| ngay_an | `date NOT NULL` |
| thoi_gian_ghi_nhan | `timestamp with time zone NOT NULL` |
| ten_mon_an | `character varying(200) NOT NULL` |
| duong_dan_hinh_anh | `character varying(500) NULL` |
| tong_calo | `numeric(7,2) NOT NULL` |
| tong_chat_dam | `numeric(6,2) NOT NULL` |
| tong_tinh_bot | `numeric(6,2) NOT NULL` |
| tong_chat_beo | `numeric(6,2) NOT NULL` |
| tong_chat_xo | `numeric(6,2) NOT NULL` |
| tao_tu_ai | `boolean NOT NULL` |
| da_xac_nhan | `boolean NOT NULL` |
| da_xoa | `boolean NOT NULL` |
| ngay_tao | `timestamp with time zone NOT NULL` |
| ngay_cap_nhat | `timestamp with time zone NOT NULL` |

### thanh_phan_bua_an

| Cột | Kiểu PostgreSQL |
|---|---|
| id | `uuid NOT NULL` |
| bua_an_id | `uuid NOT NULL` |
| thuc_pham_tham_chieu_id | `uuid NULL` |
| ten_thanh_phan | `character varying(200) NOT NULL` |
| khau_phan | `numeric(6,2) NOT NULL` |
| don_vi_tinh | `character varying(50) NOT NULL` |
| khoi_luong_quy_doi_gram | `numeric(6,2) NOT NULL` |
| luong_calo | `numeric(7,2) NOT NULL` |
| luong_chat_dam | `numeric(6,2) NOT NULL` |
| luong_tinh_bot | `numeric(6,2) NOT NULL` |
| luong_chat_beo | `numeric(6,2) NOT NULL` |
| luong_chat_xo | `numeric(6,2) NOT NULL` |

### lich_su_nhan_dien_ai

| Cột | Kiểu PostgreSQL |
|---|---|
| id | `uuid NOT NULL` |
| nguoi_dung_id | `uuid NOT NULL` |
| bua_an_id | `uuid NULL` |
| duong_dan_hinh_anh | `character varying(500) NOT NULL` |
| phan_hoi_ai_goc | `text NULL` |
| ten_mon_ai_doan | `character varying(200) NULL` |
| ten_mon_nguoi_dung_chot | `character varying(200) NULL` |
| do_tin_cay | `numeric(4,3) NULL` |
| nguoi_dung_co_sua | `boolean NOT NULL` |
| thoi_gian_xu_ly_ms | `integer NULL` |
| da_huy | `boolean NOT NULL` |
| ngay_tao | `timestamp with time zone NOT NULL` |
| ngay_cap_nhat | `timestamp with time zone NOT NULL` |

### tong_hop_dinh_duong_ngay

| Cột | Kiểu PostgreSQL |
|---|---|
| id | `uuid NOT NULL` |
| nguoi_dung_id | `uuid NOT NULL` |
| ngay | `date NOT NULL` |
| tong_calo | `numeric(7,2) NOT NULL` |
| tong_chat_dam | `numeric(6,2) NOT NULL` |
| tong_tinh_bot | `numeric(6,2) NOT NULL` |
| tong_chat_beo | `numeric(6,2) NOT NULL` |
| tong_chat_xo | `numeric(6,2) NOT NULL` |
| so_bua_an_da_ghi | `integer NOT NULL` |
| muc_tieu_calo_ngay | `numeric(6,2) NOT NULL` |
| ngay_cap_nhat | `timestamp with time zone NOT NULL` |

### nhat_ky_he_thong

| Cột | Kiểu PostgreSQL |
|---|---|
| id | `uuid NOT NULL` |
| nguoi_dung_thuc_hien_id | `uuid NULL` |
| loai_hanh_dong | `character varying(50) NOT NULL` |
| bang_tac_dong | `character varying(50) NULL` |
| id_doi_tuong | `character varying(100) NULL` |
| chi_tiet | `text NULL` |
| dia_chi_ip | `character varying(50) NULL` |
| ngay_tao | `timestamp with time zone NOT NULL` |

`chi_tiet` chỉ mô tả hành động trung tính (vd "Xác nhận bữa ăn", "Cập nhật hồ sơ", "Ghi cân nặng"), **không** chứa tên món, calo, BMI/BMR/TDEE, cân nặng hay nội dung AI (BR-46/47); đối tượng nhận dạng qua `bang_tac_dong` + `id_doi_tuong`. Cần số liệu thì join sang bảng nghiệp vụ. Mã `loai_hanh_dong` `XOA_CAN_NANG` ghi khi người dùng xóa bản ghi cân nặng; đăng nhập đúng mật khẩu vào tài khoản bị admin khóa ghi `DANG_NHAP_THAT_BAI`.

### nhat_ky_can_nang

| Cột | Kiểu PostgreSQL |
|---|---|
| id | `uuid NOT NULL` |
| nguoi_dung_id | `uuid NOT NULL` |
| ngay | `date NOT NULL` |
| can_nang | `numeric(5,2) NOT NULL` |
| ghi_chu | `character varying(200) NULL` |
| ngay_tao | `timestamp with time zone NOT NULL` |
| ngay_cap_nhat | `timestamp with time zone NOT NULL` |

### nhat_ky_nuoc_uong

| Cột | Kiểu PostgreSQL |
|---|---|
| id | `uuid NOT NULL` |
| nguoi_dung_id | `uuid NOT NULL` |
| ngay | `date NOT NULL` |
| luong_ml | `integer NOT NULL` |
| ngay_cap_nhat | `timestamp with time zone NOT NULL` |
