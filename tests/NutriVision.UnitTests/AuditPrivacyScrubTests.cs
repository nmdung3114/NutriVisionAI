using Microsoft.Data.Sqlite;
using NutriVision.Infrastructure.Persistence;

namespace NutriVision.UnitTests;

/// <summary>Làm sạch nhật ký cũ còn dữ liệu sức khỏe (BR-46/47) – chỉ đổi đúng định dạng cũ, chạy lại an toàn.</summary>
public class AuditPrivacyScrubTests
{
    [Fact]
    public void Scrubs_Old_Health_Details_And_Keeps_Neutral_Rows()
    {
        using var conn = new SqliteConnection("Data Source=:memory:");
        conn.Open();
        Exec(conn, "CREATE TABLE \"NhatKyHeThong\" (\"Id\" INTEGER PRIMARY KEY, \"LoaiHanhDong\" TEXT, \"ChiTiet\" TEXT)");

        var rows = new (string Loai, string ChiTiet, string MongDoi)[]
        {
            ("CAP_NHAT_HO_SO", "Cập nhật hồ sơ: BMI 22.49, BMR 1587.50, TDEE 2460.63", "Cập nhật hồ sơ"),
            ("GHI_CAN_NANG", "Ghi cân nặng 67.2 kg ngày 13/11/2026", "Ghi cân nặng"),
            ("NHAN_DIEN_AI", "AI nhận diện 'Bún chả Hà Nội' (2 thành phần, 1502 ms)", "AI nhận diện ảnh bữa ăn"),
            ("XAC_NHAN_BUA_AN", "Thêm bữa nhập tay 'Phở bò' (400 kcal)", "Thêm bữa nhập tay"),
            ("XAC_NHAN_BUA_AN", "Ăn lại 'Bún thịt nướng' từ bữa 802d6b2e-3d2e-4878-9e85-8d9888f80ae5 (840 kcal)", "Ăn lại bữa đã ghi"),
            ("XAC_NHAN_BUA_AN", "Xác nhận bữa 'Bún chả Hà Nội' (561.00 kcal)", "Xác nhận bữa ăn"),
            ("SUA_BUA_AN", "Sửa bữa 'Cơm sáng' (390.00 kcal)", "Sửa bữa ăn"),
            ("XOA_BUA_AN", "Xóa bữa 'Cơm sáng'", "Xóa bữa ăn"),
            // Định dạng mới / không nhạy cảm → giữ nguyên.
            ("SUA_BUA_AN", "Hoàn tác về kết quả AI gốc", "Hoàn tác về kết quả AI gốc"),
            ("XAC_NHAN_BUA_AN", "Ăn lại từ bữa 802d6b2e-3d2e-4878-9e85-8d9888f80ae5", "Ăn lại từ bữa 802d6b2e-3d2e-4878-9e85-8d9888f80ae5"),
            ("NHAN_DIEN_AI", "AI không dùng được: Dịch vụ nhận diện AI chưa được cấu hình trên máy chủ.", "AI không dùng được: Dịch vụ nhận diện AI chưa được cấu hình trên máy chủ."),
            ("DANG_NHAP", "Xác nhận bữa 'không phải bữa ăn'", "Xác nhận bữa 'không phải bữa ăn'"),
        };
        for (var i = 0; i < rows.Length; i++)
        {
            using var cmd = conn.CreateCommand();
            cmd.CommandText = "INSERT INTO \"NhatKyHeThong\" VALUES ($id, $loai, $ct)";
            cmd.Parameters.AddWithValue("$id", i);
            cmd.Parameters.AddWithValue("$loai", rows[i].Loai);
            cmd.Parameters.AddWithValue("$ct", rows[i].ChiTiet);
            cmd.ExecuteNonQuery();
        }

        for (var lan = 0; lan < 2; lan++) // chạy 2 lần: phải idempotent
            foreach (var sql in AuditPrivacyScrub.Statements("")) Exec(conn, sql);

        for (var i = 0; i < rows.Length; i++)
        {
            using var cmd = conn.CreateCommand();
            cmd.CommandText = $"SELECT \"ChiTiet\" FROM \"NhatKyHeThong\" WHERE \"Id\" = {i}";
            Assert.Equal(rows[i].MongDoi, (string?)cmd.ExecuteScalar());
        }
    }

    private static void Exec(SqliteConnection conn, string sql)
    {
        using var cmd = conn.CreateCommand();
        cmd.CommandText = sql;
        cmd.ExecuteNonQuery();
    }
}
