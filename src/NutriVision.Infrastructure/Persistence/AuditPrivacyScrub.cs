namespace NutriVision.Infrastructure.Persistence;

/// <summary>
/// Làm sạch <c>NhatKyHeThong.ChiTiet</c> ghi theo định dạng cũ (trước khi ẩn dữ liệu sức khỏe khỏi nhật ký):
/// bỏ tên món, kcal, BMI/BMR/TDEE, cân nặng – thay bằng câu trung tính giống định dạng mới (BR-46/47).
/// Mẫu LIKE chỉ khớp định dạng cũ (tên món trong dấu nháy, "BMI …", "… kg …") nên chạy lại nhiều lần vẫn an toàn.
/// </summary>
public static class AuditPrivacyScrub
{
    public static readonly IReadOnlyList<(string LoaiHanhDong, string LikeCu, string ChiTietMoi)> Rules =
    [
        ("CAP_NHAT_HO_SO", "Cập nhật hồ sơ:%", "Cập nhật hồ sơ"),
        ("GHI_CAN_NANG", "Ghi cân nặng % kg%", "Ghi cân nặng"),
        ("NHAN_DIEN_AI", "AI nhận diện '%", "AI nhận diện ảnh bữa ăn"),
        ("XAC_NHAN_BUA_AN", "Thêm bữa nhập tay '%", "Thêm bữa nhập tay"),
        ("XAC_NHAN_BUA_AN", "Ăn lại '%", "Ăn lại bữa đã ghi"),
        ("XAC_NHAN_BUA_AN", "Xác nhận bữa '%", "Xác nhận bữa ăn"),
        ("SUA_BUA_AN", "Sửa bữa '%", "Sửa bữa ăn"),
        ("XOA_BUA_AN", "Xóa bữa '%", "Xóa bữa ăn"),
    ];

    /// <summary>Các câu UPDATE; <paramref name="unicodePrefix"/> = "N" cho SQL Server, "" cho SQLite.</summary>
    public static IEnumerable<string> Statements(string unicodePrefix) =>
        Rules.Select(r =>
            $"UPDATE \"NhatKyHeThong\" SET \"ChiTiet\" = {unicodePrefix}'{Q(r.ChiTietMoi)}' " +
            $"WHERE \"LoaiHanhDong\" = '{r.LoaiHanhDong}' AND \"ChiTiet\" LIKE {unicodePrefix}'{Q(r.LikeCu)}'");

    private static string Q(string s) => s.Replace("'", "''");
}
