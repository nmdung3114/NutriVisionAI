# NutriVision AI – Tài liệu chức năng và hướng dẫn sử dụng

NutriVision AI là ứng dụng web theo dõi dinh dưỡng: người dùng chụp ảnh bữa ăn, AI nhận diện món, người dùng kiểm tra lại rồi lưu, hệ thống tính calo và dinh dưỡng và lập báo cáo.

**Quy trình chính:** Chụp hoặc tải ảnh → AI nhận diện → Người dùng hiệu chỉnh → Tính dinh dưỡng → Lưu → Theo dõi và báo cáo.

---

## 1. Tổng quan

### 1.1 Vai trò

| Vai trò | Làm được gì |
|---|---|
| Khách | Xem trang giới thiệu, đăng ký, đăng nhập, lấy lại mật khẩu |
| Người dùng | Ghi bữa ăn, xem lịch sử và báo cáo, theo dõi cân nặng và nước, quản lý hồ sơ |
| Quản trị viên | Mọi chức năng của người dùng, thêm: thống kê hệ thống, quản lý tài khoản, xem nhật ký |

### 1.2 Danh sách màn hình (17 màn hình chính)

| # | Màn hình | Đường dẫn | Dành cho |
|---|---|---|---|
| 1 | Trang chủ giới thiệu | `/` | Khách |
| 2 | Đăng nhập | `/login` | Khách |
| 3 | Đăng ký | `/register` | Khách |
| 4 | Quên mật khẩu | `/forgot-password` | Khách |
| 5 | Đặt lại mật khẩu | `/reset-password` | Khách (mở từ email) |
| 6 | Xác thực email | `/verify-email` | Khách (mở từ email) |
| 7 | Tổng quan hôm nay | `/dashboard` | Người dùng |
| 8 | Ghi bữa ăn | `/meals/new` | Người dùng |
| 9 | Kiểm tra và hiệu chỉnh (gồm nhập tay) | `/meals/review/…` | Người dùng |
| 10 | Nhật ký ăn uống | `/meals` | Người dùng |
| 11 | Chi tiết bữa ăn | `/meals/<mã bữa>` | Người dùng |
| 12 | Báo cáo dinh dưỡng | `/reports` | Người dùng |
| 13 | Cân nặng và nước uống | `/tracking` | Người dùng |
| 14 | Hồ sơ của mình (2 tab) | `/profile` | Người dùng |
| 15 | Thống kê hệ thống | `/admin` | Quản trị |
| 16 | Quản lý người dùng | `/admin/users` | Quản trị |
| 17 | Nhật ký hệ thống | `/admin/logs` | Quản trị |

Ngoài ra có 3 màn hình hệ thống: trang không tìm thấy (404), trang lỗi giao diện và trang báo mất mạng.

### 1.3 Điều hướng chung

- **Máy tính:** thanh menu bên trái. Quản trị viên có thêm nhóm menu quản trị.
- **Điện thoại:** thanh menu dưới đáy, nút tròn ở giữa để ghi bữa ăn nhanh. Các mục còn lại nằm trong nút menu ở góc trên.
- **Góc trên bên phải:** đổi giao diện Sáng / Tối / Theo hệ thống; ảnh đại diện mở menu Hồ sơ và Đăng xuất.
- Có thể **cài web như ứng dụng** trên điện thoại từ menu trình duyệt.

---

## 2. Khởi động và tài khoản dùng thử

Phần này dành cho người chạy hệ thống trên máy. Cần .NET 8, Node.js từ 20.9 và Docker.

```bash
./setup.sh      # cài đặt, chạy một lần
./run_all.sh    # bật cơ sở dữ liệu, backend và giao diện
```
Mở **http://localhost:3000**.

| Tài khoản dùng thử | Mật khẩu | Vai trò |
|---|---|---|
| `user@nutrivision.ai` | `User@123` | Người dùng, có sẵn dữ liệu khoảng 30 ngày |
| `admin@nutrivision.ai` | `Admin@123` | Quản trị viên |

Hai tài khoản này chỉ có ở môi trường phát triển. Email xác thực và đặt lại mật khẩu ở môi trường này được ghi thành file trong `src/NutriVision.Api/App_Data/outbox/`, trừ khi đã cấu hình gửi email thật (`./tools/cau-hinh-email.sh`).

---

## 3. Màn hình khách và tài khoản

### 3.1 Trang chủ (`/`)
Giới thiệu ứng dụng, 4 chức năng chính và 3 bước sử dụng. Nút **Đăng ký**, **Đăng nhập**. Người đã đăng nhập vào trang này sẽ được chuyển thẳng tới Tổng quan.

### 3.2 Đăng ký (`/register`)
1. Nhập **họ tên** (2–100 ký tự), **email**, **mật khẩu** và **xác nhận mật khẩu**.
2. Mật khẩu tối thiểu 8 ký tự, có cả chữ và số. Thanh đo cho biết độ mạnh.
3. Tích **đồng ý điều khoản**, bấm đăng ký.
4. Mở email, bấm liên kết xác thực (hiệu lực **24 giờ**).

Chưa xác thực thì chưa đăng nhập được. Chưa nhận được email thì dùng nút **Gửi lại email xác thực** (mỗi 60 giây một lần).

### 3.3 Xác thực email (`/verify-email`)
Tự xử lý khi mở từ liên kết. Có các kết quả: thành công (tự chuyển sang đăng nhập), đã xác thực trước đó, liên kết hết hạn, liên kết không hợp lệ.

### 3.4 Đăng nhập (`/login`)
- Nhập email và mật khẩu; nút con mắt để hiện hoặc ẩn mật khẩu.
- **Sai 5 lần** liên tiếp: tài khoản tạm khóa **15 phút**, màn hình hiện giờ mở khóa.
- Tài khoản bị quản trị viên khóa sẽ có thông báo liên hệ quản trị viên.

### 3.5 Quên và đặt lại mật khẩu
1. Ở `/forgot-password`, nhập email. Hệ thống luôn trả cùng một thông báo, để người lạ không dò được email nào đã đăng ký.
2. Bấm liên kết trong email (hiệu lực **60 phút**, dùng một lần).
3. Nhập mật khẩu mới. Mọi thiết bị đang đăng nhập sẽ bị đăng xuất.

---

## 4. Màn hình người dùng

### 4.1 Tổng quan hôm nay (`/dashboard`)

| Khối | Nội dung |
|---|---|
| Lời chào | Chào theo giờ, mục tiêu calo hôm nay, calo còn lại, số ngày ghi liên tiếp, nút chụp bữa hiện tại |
| Năng lượng hôm nay | Vòng calo đã nạp so với mục tiêu; đạm, tinh bột, béo; trạng thái |
| Bữa ăn hôm nay | 4 bữa (sáng, trưa, tối, phụ). Bữa đã ghi: xem chi tiết. Bữa trống: **Ghi ngay** |
| Ghi nhanh món hay ăn | Tối đa 6 món thường ăn; bấm **+** để ghi vào bữa hiện tại, không cần chụp |
| 7 ngày qua | Biểu đồ calo từng ngày so với mục tiêu |
| Gợi ý món ăn | Tối đa 6 món, dựa trên lịch sử 30 ngày và mục tiêu |

**Trạng thái calo** dùng chung toàn hệ thống: **Thiếu** dưới 90% mục tiêu · **Đạt chuẩn** 90–110% · **Vượt** trên 110%.

Người dùng mới chưa có bữa nào sẽ thấy lời mời thêm bữa ăn đầu tiên. Chưa nhập hồ sơ thì có lời nhắc hoàn thiện, và mục tiêu tạm tính là 2.000 kcal.

### 4.2 Ghi bữa ăn (`/meals/new`)
1. **Chọn loại bữa**: sáng, trưa, tối hoặc phụ (đã chọn sẵn theo giờ).
2. **Đưa ảnh vào**, một trong ba cách: chọn ảnh từ máy, kéo thả, hoặc **Chụp ảnh** bằng camera.
3. Yêu cầu ảnh: JPG, PNG hoặc WEBP, tối đa **10 MB**, tối thiểu **224×224 px**.
4. Bấm **Tiếp tục nhận diện AI**. Có thể hủy khi đang chờ.
5. Hệ thống tạo **bản nháp** và mở màn hình hiệu chỉnh.

Cách khác: **Nhập tay món ăn** (không cần ảnh) hoặc ghi lại món hay ăn ở cuối trang.

Nếu AI không nhận diện được hoặc chưa được cấu hình, bạn vẫn nhập tay tiếp và ảnh được giữ lại.

### 4.3 Kiểm tra và hiệu chỉnh (`/meals/review/…`)

| Việc | Cách làm |
|---|---|
| Sửa tên món | Bấm biểu tượng bút cạnh tên |
| Đổi loại bữa, ngày ăn | Chọn ở đầu trang (ngày không được ở tương lai) |
| Sửa khẩu phần | Nhập số (lớn hơn 0) và chọn đơn vị: g, ml, kg, bát, chén, đĩa, tô, miếng, quả… |
| Thêm thành phần | Gõ vào ô tìm kiếm (tìm được cả khi gõ không dấu) |
| Xóa thành phần | Biểu tượng thùng rác |
| Thành phần chưa có dữ liệu dinh dưỡng | Chọn món gần đúng được gợi ý, hoặc tự nhập giá trị trên 100 g, hoặc xóa |
| Quay về kết quả AI | **Hoàn tác AI gốc** |

- Tổng calo và dinh dưỡng bên cạnh cập nhật ngay khi sửa.
- Bấm **Xác nhận và lưu bữa ăn** thì bữa mới được tính vào ngày. Cần ít nhất một thành phần có đủ dữ liệu.
- **Hủy bỏ** sẽ xóa bản nháp và ảnh. Bản nháp bỏ dở quá 24 giờ cũng tự bị xóa.

Độ tin cậy của AI được hiển thị để tham khảo. Kết quả AI chỉ là gợi ý.

### 4.4 Nhật ký ăn uống (`/meals`)
- Lọc theo thời gian (Hôm nay, 7 ngày, 30 ngày, Tùy chọn) và theo loại bữa.
- Bữa ăn nhóm theo ngày, mỗi ngày có tổng calo so với mục tiêu. Mỗi trang 20 bữa.
- Mỗi bữa: **xem**, **sửa**, **xóa**. Trên điện thoại có thể vuốt sang trái để xóa.

### 4.5 Chi tiết bữa ăn (`/meals/<mã bữa>`)
- Ảnh, tổng calo, phần trăm nhu cầu ngày, biểu đồ đạm – tinh bột – béo.
- Bảng thành phần: khẩu phần, calo, đạm, tinh bột, béo của từng thành phần.
- Với bữa do AI nhận diện: so sánh **AI đoán gì** và **kết quả bạn chốt**.
- Nút: **Ăn lại hôm nay**, **Sửa**, **Xóa**, **Hoàn tác về AI gốc** (nếu có).

Mỗi người chỉ xem được bữa ăn của mình.

### 4.6 Báo cáo dinh dưỡng (`/reports`)
1. Chọn **7 ngày**, **30 ngày** hoặc **Tùy chọn** (tối đa 366 ngày).
2. Xem:
   - calo, đạm, tinh bột, béo **trung bình mỗi ngày**, kèm đánh giá Thấp / Đạt chuẩn / Cao;
   - xu hướng tăng, giảm hay ổn định;
   - biểu đồ năng lượng theo ngày và cơ cấu nhóm chất;
   - khuyến nghị cho giai đoạn.
3. **Xuất báo cáo PDF** hoặc **Xuất dữ liệu CSV**.

Cuối trang là **lịch tháng**: mỗi ngày tô màu theo trạng thái calo, bấm mũi tên để xem tháng khác. Trung bình chỉ tính trên các ngày có ghi bữa ăn.

### 4.7 Cân nặng và nước uống (`/tracking`)

**Nước uống**
- Cộng nhanh 150 ml, 250 ml hoặc 500 ml; **− 250** để bớt.
- Mục tiêu khoảng 35 ml cho mỗi kg cân nặng. Có biểu đồ 7 ngày.

**Cân nặng**
- Ghi cân nặng (10–150 kg), chọn ngày, thêm ghi chú (tối đa 200 ký tự).
- Mỗi ngày một bản ghi; ghi lại trong cùng ngày sẽ thay số cũ.
- Biểu đồ 30 ngày, 90 ngày hoặc 1 năm; thay đổi 7 ngày và 30 ngày; BMI hiện tại.
- Bản ghi mới nhất được cập nhật vào hồ sơ, tính lại BMI và TDEE.

### 4.8 Hồ sơ của mình (`/profile`)

**Tab Thông tin**

| Trường | Giới hạn |
|---|---|
| Họ tên | 2–100 ký tự |
| Giới tính | Nam hoặc Nữ |
| Ngày sinh | Tuổi từ 10 đến 100 |
| Chiều cao | 50–200 cm |
| Cân nặng | 10–150 kg |
| Mức độ vận động | 5 mức, từ ít vận động đến rất năng động |
| Mục tiêu calo | Dùng TDEE (khuyến nghị) hoặc tự đặt 800–6.000 kcal |

Khi lưu, hệ thống tính:
- **BMI**: chỉ số khối cơ thể và phân loại gầy, bình thường, thừa cân, béo phì.
- **BMR**: năng lượng cơ thể dùng khi nghỉ (công thức Mifflin–St Jeor).
- **TDEE**: tổng năng lượng tiêu hao mỗi ngày (BMR nhân hệ số vận động).

**Ảnh đại diện:** JPG, PNG hoặc WEBP, tối đa 5 MB. Cần lưu hồ sơ trước khi đổi ảnh.

**Tab Bảo mật:** đổi mật khẩu (nhập mật khẩu hiện tại; mật khẩu mới phải khác). Sau khi đổi, các thiết bị khác bị đăng xuất.

---

## 5. Màn hình quản trị

Quản trị viên **không xem được** bữa ăn, ảnh món ăn hay hồ sơ của người dùng.

### 5.1 Thống kê hệ thống (`/admin`)
- Chọn kỳ: 7, 30, 90 ngày hoặc tùy chọn.
- Số người dùng (tổng, đang hoạt động, bị khóa) và tổng bữa ăn, tính trên toàn thời gian.
- Trong kỳ: số ảnh AI đã xử lý, số lần AI thất bại, tỷ lệ AI chính xác, thời gian xử lý trung bình.
- Biểu đồ bữa ăn, người dùng mới và lượt nhận diện theo ngày.

*Tỷ lệ AI chính xác* là phần trăm bữa do AI nhận diện mà người dùng không phải sửa. Con số `n = …` cho biết tính trên bao nhiêu bữa.

### 5.2 Quản lý người dùng (`/admin/users`)
- Tìm theo tên hoặc email; lọc theo trạng thái và vai trò; 20 dòng mỗi trang.
- **Khóa / Mở khóa** tài khoản; người bị khóa bị đăng xuất ngay.
- **Đổi vai trò** giữa người dùng và quản trị viên.
- **Xem nhật ký** của một người.
- Không tự khóa hay đổi vai trò của chính mình. Tài khoản chưa xác thực email không khóa được.

### 5.3 Nhật ký hệ thống (`/admin/logs`)
- Ghi lại ai làm gì, lúc nào: đăng nhập, đăng ký, đổi mật khẩu, thao tác bữa ăn, thao tác quản trị…
- Lọc theo loại hành động, khoảng ngày, email người dùng. 30 dòng mỗi trang.
- Chỉ xem, không sửa hay xóa. Không chứa tên món, calo hay chỉ số cơ thể.

---

## 6. Quy tắc chung và bảo mật

- Chỉ bữa **đã xác nhận** và **chưa xóa** được tính vào tổng ngày, Tổng quan và báo cáo.
- Xóa bữa ăn là xóa mềm: biến mất trên giao diện.
- Dinh dưỡng luôn lấy từ **bảng thực phẩm tham chiếu** hoặc do người dùng nhập; hệ thống không tự bịa số.
- Mật khẩu được mã hóa; đăng nhập sai nhiều lần bị khóa tạm; thao tác đăng nhập quá nhanh bị giới hạn.
- Ảnh chỉ chủ sở hữu xem được, qua đường dẫn có thời hạn.
- Ngày được tính theo giờ Việt Nam.

---

## 7. Giới hạn hiện tại

- **Nhận diện AI** cần khóa Google Gemini hoặc dịch vụ AI riêng. Chưa cấu hình thì chức năng quét ảnh chuyển sang nhập tay.
- **Bảng thực phẩm** hiện có 110 món, giá trị gần đúng, dùng để minh họa.
- Chưa hỗ trợ ảnh định dạng HEIC.
- "Điều khoản sử dụng" và "Chính sách bảo mật" chưa có trang nội dung riêng.
- Chưa có chức năng người dùng tự xóa tài khoản.

---

## 8. Câu hỏi thường gặp

| Tình huống | Cách xử lý |
|---|---|
| Không nhận được email xác thực | Kiểm tra thư rác, đợi 60 giây rồi bấm gửi lại |
| Báo tài khoản tạm khóa | Đợi 15 phút, hoặc đặt lại mật khẩu |
| Ảnh bị từ chối | Dùng JPG, PNG hoặc WEBP, dưới 10 MB, mỗi cạnh từ 224 px |
| AI nhận sai món | Sửa tên và thành phần ở màn hiệu chỉnh rồi mới lưu |
| Không lưu được bữa ăn | Xử lý các thành phần đang báo "chưa có dữ liệu dinh dưỡng" |
| Báo cáo trống | Chọn khoảng thời gian rộng hơn; chỉ ngày có ghi bữa mới có số liệu |
