# Hướng dẫn kết nối với web NutriVision AI – cho nhóm Pipeline và nhóm AI

Tài liệu này tóm tắt những gì hai nhóm **cần biết**, **cần làm** và **chỗ nối** với web. Chi tiết kỹ thuật nằm ở:

- `docs/pipeline-integration.md`: bảng, cột, cách nạp tăng dần, ghi bảng thực phẩm (nhóm Pipeline).
- `docs/ai-integration.md`: hợp đồng request/response của dịch vụ nhận diện (nhóm AI).
- `database/pipeline-access.sql`: tài khoản CSDL quyền tối thiểu cho Pipeline.
- `tools/mock-ai-server/server.py`: dịch vụ AI mẫu đúng hợp đồng.

Khi hai tài liệu này và tài liệu chi tiết khác nhau, **tài liệu chi tiết là chuẩn**.

---

## 1. Bức tranh chung

```
Người dùng ──ảnh──▶ Web (ASP.NET Core) ──POST /analyze──▶ Dịch vụ AI (nhóm AI)
                      │   ◀── tên món + thành phần + gram ──┘
                      │ ghi
                      ▼
               PostgreSQL (schema public) ──đọc──▶ Pipeline: Airflow + dbt ──▶ staging / marts ──▶ Superset
                      ▲                                       │
                      └──── ghi bảng thuc_pham_tham_chieu ◀───┘
```

Ba điểm nối:

| # | Điểm nối | Bên cung cấp | Bên dùng |
|---|---|---|---|
| A | API nhận diện ảnh `POST /analyze` | Nhóm AI | Web |
| B | Đọc dữ liệu nghiệp vụ trong PostgreSQL (bữa ăn, kết quả AI, tổng hợp ngày…) | Web | Pipeline |
| C | Bảng thực phẩm tham chiếu `thuc_pham_tham_chieu` (dinh dưỡng / 100 g) | Pipeline ghi | Web tính dinh dưỡng; AI dùng tên món |

Nguyên tắc chung: **web không bao giờ tự bịa số dinh dưỡng**. AI chỉ trả tên và khối lượng; dinh dưỡng luôn lấy từ bảng thực phẩm do Pipeline cung cấp.

---

## 2. Dùng chung cho cả hai nhóm

**Chạy web trên máy mình** (cần .NET 8, Node.js ≥ 20.9, Docker):
```bash
./setup.sh          # lần đầu
./run_all.sh        # PostgreSQL (Docker, cổng 5433) + backend :5000 + frontend :3000
```
- Tài khoản demo: `user@nutrivision.ai / User@123` (có ~30 ngày dữ liệu mẫu), `admin@nutrivision.ai / Admin@123`.
- CSDL dev: `localhost:5433`, database `nutrivision`, user `nutrivision` / `NutriVision@2026` (**chỉ máy dev**).
- Swagger: http://localhost:5000/swagger.

**Quy tắc phối hợp**
- Muốn đổi hợp đồng (thêm/đổi cột Pipeline đọc, đổi request/response AI): báo nhóm web trước. Bên đổi cập nhật tài liệu chi tiết tương ứng trong cùng lần thay đổi.
- Bí mật (mật khẩu CSDL của Pipeline, API key của AI) lưu trong **HashiCorp Vault**, không ghi vào repo hay chat. Web đọc bí mật qua biến môi trường, nên Vault cần đẩy giá trị vào biến môi trường khi chạy (Vault Agent / Kubernetes secret…).
- Thời gian lưu theo **UTC** (`timestamptz`); cột kiểu ngày (`date`) là **ngày theo giờ Việt Nam**.

---

## 3. Nhóm Pipeline

### 3.1 Cần lưu ý
1. **CSDL là PostgreSQL 17**, schema `public`. Tên bảng/cột **chữ thường + gạch dưới** (`bua_an.tong_calo`), viết SQL không cần ngoặc kép. Dùng adapter **dbt-postgres**. Schema do **migration của web** quản lý: không tạo hay sửa bảng trong `public`.
2. **Bữa ăn hợp lệ** = `da_xac_nhan = true AND da_xoa = false`. Bản nháp là kết quả AI chưa chốt. Bữa đã xóa là xóa mềm.
3. **Nạp tăng dần** theo `ngay_cap_nhat` (UTC), không theo `id` (là `uuid`, không tăng dần).
   - `thanh_phan_bua_an` không có mốc riêng: khi `bua_an.ngay_cap_nhat` đổi thì nạp lại toàn bộ thành phần của bữa đó (thành phần cũ bị xóa và thay mới).
   - `nhat_ky_he_thong` chỉ thêm, nên dùng `ngay_tao` làm mốc.
4. **Xóa cứng** chỉ có ở 3 chỗ: bản nháp bị hủy/bỏ dở quá 24 giờ, thành phần của bữa vừa sửa, bản ghi cân nặng. Lên lịch **full refresh định kỳ** cho các bảng này.
5. **`tong_hop_dinh_duong_ngay`**:
   - `so_bua_an_da_ghi = 0` nghĩa là ngày chưa ghi; dòng không bị xóa khi người dùng xóa hết bữa.
   - `muc_tieu_calo_ngay` là mục tiêu **lịch sử** của ngày đó, không phải mục tiêu hiện tại.
6. **Dữ liệu AI** (`lich_su_nhan_dien_ai`): mỗi dòng là một lần quét ảnh, kể cả lần bị người dùng hủy (`da_huy = true`, `bua_an_id = NULL`). `phan_hoi_ai_goc` là JSON **đã chuẩn hóa**, không phải phản hồi thô của AI.
7. **Bảo mật và quyền riêng tư**:
   - Tài khoản Pipeline không đọc được mật khẩu, token, bảng `token_lam_moi`.
   - `nhat_ky_he_thong.chi_tiet` không chứa dữ liệu sức khỏe; muốn có số liệu thì join sang bảng nghiệp vụ.
   - Báo cáo trên Superset chỉ dùng số **tổng hợp/ẩn danh**, không hiện email hay tên từng người (BR-45…47).
8. **Định nghĩa chỉ số AI** phải khớp trang Thống kê của web:
   - Tỷ lệ chính xác = số bữa AI đã xác nhận mà người dùng **không sửa** / số bữa AI đã xác nhận (chưa xóa), cùng kỳ.
   - Lần thất bại = `phan_hoi_ai_goc IS NULL`.
   - Thời gian xử lý trung bình chỉ tính lần thành công.

   Nếu dùng định nghĩa khác (ví dụ chia cho mọi lượt quét), đặt tên chỉ số khác để không nhầm.

### 3.2 Cần làm
- [ ] Tạo tài khoản Pipeline: chạy `database/pipeline-access.sql` với mật khẩu lấy từ Vault (lệnh mẫu ở đầu file). Script chạy lại an toàn.
- [ ] Cấu hình dbt profile kết nối `host / port / dbname=nutrivision / user=nutrivision_pipeline`; đầu ra đặt ở schema `staging` và `marts`.
- [ ] Viết `sources.yml` cho 11 bảng và model staging, kèm dbt test (`unique`, `not_null`, `relationships`, `accepted_values` cho `loai_bua_an`, `trang_thai`…).
- [ ] Mart gợi ý:
  - dinh dưỡng theo ngày/tuần/người dùng (từ `tong_hop_dinh_duong_ngay`);
  - chất lượng AI (từ `lich_su_nhan_dien_ai` + `bua_an`: độ tin cậy, tỷ lệ sửa, tỷ lệ bỏ, độ lệch calo AI so với kết quả chốt);
  - hoạt động người dùng (đăng ký, số ngày ghi);
  - giám sát pipeline.
- [ ] DAG Airflow (Astronomer Cosmos): nạp tăng dần theo `ngay_cap_nhat`, full refresh định kỳ cho bảng có xóa cứng, chạy `dbt test` sau mỗi lần build.
- [ ] Dashboard Superset theo 3 nhóm trong đề tài: chất lượng AI, xu hướng dinh dưỡng, trạng thái pipeline.
- [ ] **Cung cấp dữ liệu thực phẩm** cho bảng `thuc_pham_tham_chieu` (mục 3.3). Khi đã có dữ liệu thật, báo nhóm web đặt `Database__SeedFoods=false` để tắt 110 món mẫu.

### 3.3 Điểm nối C: ghi bảng thực phẩm
- **Upsert** theo `ma_thuc_pham` (`INSERT … ON CONFLICT (ma_thuc_pham) DO UPDATE`).
  - Không đổi `id` của dòng đã có.
  - **Không xóa** món: món ngừng dùng thì đặt `dang_hoat_dong = false`, vì bữa ăn cũ đang tham chiếu tới.
- Giá trị dinh dưỡng tính **trên 100 g**, ≥ 0 (calo ≤ 900, các chất ≤ 100).
  - `don_vi_chuan` + `khoi_luong_chuan` là khẩu phần chuẩn, ví dụ 1 tô = 450 g.
- `ten_thuc_pham` tiếng Việt có dấu. **Đây cũng là tên mà nhóm AI phải trả về** để web tự khớp (mục 4), nên khi đổi tên món phải báo nhóm AI.
- Web lưu danh mục trong bộ nhớ tạm 10 phút, nên dữ liệu mới hiện trên web chậm nhất sau 10 phút, không cần khởi động lại.

---

## 4. Nhóm AI

### 4.1 Cần lưu ý
1. **Web gọi dịch vụ của nhóm**:
   - Gọi `POST {BaseUrl}/analyze`, gửi JSON `{"image": "<base64>", "contentType": "image/jpeg|image/png|image/webp", "ngonNgu": "vi"}`, kèm `Authorization: Bearer <key>` nếu có key.
   - Trả về HTTP 200 với `{"isFood": true, "tenMonAn": "...", "doTinCay": 0.0–1.0, "thanhPhan": [{"ten": "...", "gram": 123}]}`.
   - Chi tiết: `docs/ai-integration.md`.
2. **Ảnh web gửi sang đã được kiểm tra**: đúng định dạng JPEG/PNG/WEBP thật (không chỉ đuôi file), ≤ 10 MB, cạnh ngắn ≥ 224 px.
3. **Tên thành phần quyết định việc tính dinh dưỡng**: web so khớp `thanhPhan[].ten` với `ten_thuc_pham` (không phân biệt dấu và hoa/thường).
   - Điểm khớp ≥ 0,75 thì tự nhận; thấp hơn thì người dùng phải tự chọn món hoặc nhập tay.
   - Trả **đúng tên trong bảng thực phẩm** là cách tốt nhất. Lấy danh sách tên từ bảng `thuc_pham_tham_chieu` (qua nhóm Pipeline), từ API `GET /api/foods`, hoặc từ file mẫu `src/NutriVision.Infrastructure/Seed/FoodSeedData.cs`.
4. **Giới hạn và hành vi phía web**:
   - `gram` phải > 0; giá trị trên 5000 bị cắt về 5000; thành phần tên rỗng bị bỏ.
   - `isFood: false` khi ảnh không phải đồ ăn: web báo và cho người dùng nhập tay.
   - `doTinCay` hiện trên giao diện, nên chỉ trả khi có ý nghĩa.
5. **Thời gian chờ và thử lại**:
   - Web chờ tối đa **30 giây** mỗi lần.
   - Lỗi 429, 5xx, timeout hoặc lỗi mạng: web thử lại tối đa **2 lần**. Lỗi 4xx khác: không thử lại.
   - Lần thử cuối vẫn hỏng thì người dùng chuyển sang nhập tay. Mục tiêu nên < 10 giây, vì người dùng đứng chờ trên màn hình.
6. **Phản hồi được lưu lại** (dạng đã chuẩn hóa) cạnh kết quả người dùng chốt. Đây là nguồn đánh giá độ chính xác AI, nên không trả dữ liệu thừa hay dữ liệu cá nhân trong phản hồi.

### 4.2 Cần làm
- [ ] Dựng dịch vụ `POST /analyze`, thêm `GET /health`, theo đúng hợp đồng. Có thể bắt đầu từ `tools/mock-ai-server/server.py`, thay phần "chọn kết quả mẫu" bằng mô hình thật.
- [ ] Đồng bộ danh sách tên món với nhóm Pipeline (mục 3.3) để tên trả về khớp bảng thực phẩm.
- [ ] Tự kiểm bằng curl (lệnh mẫu trong `docs/ai-integration.md`). Sau đó chạy web nối vào dịch vụ:
  ```bash
  cd src/NutriVision.Api
  Ai__Provider=Http Ai__BaseUrl=http://<máy-AI>:<cổng> Ai__ApiKey=<key> dotnet run --launch-profile http
  ```
  rồi vào *Ghi bữa ăn*, tải ảnh và kiểm tra kết quả ở màn hình *Hiệu chỉnh*.
- [ ] Cung cấp cho nhóm web: địa chỉ dịch vụ, API key (qua Vault), thời gian xử lý trung bình, danh sách món mô hình nhận được.
- [ ] Theo dõi chất lượng qua mart AI của nhóm Pipeline và trang *Thống kê hệ thống* của web: tỷ lệ sửa, tỷ lệ bỏ, độ tin cậy.

**Phương án tạm thời:** nếu chưa có mô hình riêng, web dùng được Google Gemini chỉ bằng cấu hình (`Ai__Provider=Gemini`, `Ai__ApiKey=...`).

---

## 5. Việc chưa có, cần ba nhóm thống nhất

| # | Vấn đề | Hiện trạng | Cần quyết định |
|---|---|---|---|
| 1 | **Ảnh bữa ăn để huấn luyện lại AI** | Ảnh lưu trên đĩa máy chủ web (`App_Data/uploads/meals/<id người dùng>/…`); CSDL chỉ có đường dẫn tương đối `duong_dan_hinh_anh`. Chưa có cách xuất ảnh cho Pipeline/AI | Có được dùng ảnh người dùng để huấn luyện không (cần sự đồng ý của người dùng), xuất qua kênh nào (thư mục dùng chung, object storage…), có ẩn danh hóa không |
| 2 | **Phản hồi thô của AI** | Chỉ lưu bản đã chuẩn hóa | Nhóm AI có cần lưu thêm phản hồi thô để gỡ lỗi mô hình không (thêm cột, cần migration) |
| 3 | **Web đọc lại kết quả từ marts** | Chưa có; web chỉ đọc bảng thực phẩm từ Pipeline | Có muốn web hiển thị số liệu từ marts (ví dụ gợi ý món theo xu hướng) không |
| 4 | **Vault** | Web đọc bí mật từ biến môi trường | Cách Vault đưa bí mật vào biến môi trường của web và Airflow khi triển khai |
| 5 | **Môi trường triển khai** | Mới chạy trên máy dev (Docker) | Máy chủ chung cho CSDL, dịch vụ AI, Airflow/Superset; địa chỉ, cổng, cách các dịch vụ thấy nhau |
| 6 | **Bảng thực phẩm** | 110 món mẫu (giá trị gần đúng) | Nguồn dữ liệu chuẩn (Bảng thành phần thực phẩm Việt Nam…), mã món, lịch cập nhật |
