namespace NutriVision.Domain.Services;

/// <summary>
/// Ngưỡng đánh giá năng lượng nạp vào so với mục tiêu calo – dùng chung cho dashboard, lịch tháng, huy hiệu,
/// báo cáo và nhận xét tuần để mọi màn hình cùng kết luận: Thiếu (&lt; 90%), Đạt chuẩn (90–110%), Vượt (&gt; 110%).
/// </summary>
public static class CalorieStatus
{
    public const string Thieu = "Thieu", DatChuan = "DatChuan", Vuot = "Vuot";

    /// <summary>Cận dưới (%): đạt chuẩn khi ≥ giá trị này.</summary>
    public const decimal LowerPercent = 90m;
    /// <summary>Cận trên (%): vượt khi &gt; giá trị này.</summary>
    public const decimal UpperPercent = 110m;

    public const decimal LowerRatio = LowerPercent / 100m, UpperRatio = UpperPercent / 100m;

    /// <summary>Phân loại theo phần trăm mục tiêu đã đạt.</summary>
    public static string Classify(decimal percent) => percent > UpperPercent ? Vuot : percent >= LowerPercent ? DatChuan : Thieu;

    /// <summary>Phần trăm mục tiêu, làm tròn 1 chữ số như số hiển thị trên giao diện.</summary>
    public static decimal Percent(decimal actual, decimal target) => target > 0 ? Math.Round(actual / target * 100m, 1) : 0m;

    /// <summary>
    /// Phân loại theo calo thực tế và mục tiêu (dựa trên phần trăm đã làm tròn để khớp số hiển thị);
    /// mục tiêu ≤ 0 coi như đạt chuẩn (không có cơ sở so sánh).
    /// </summary>
    public static string Classify(decimal actual, decimal target) => target <= 0 ? DatChuan : Classify(Percent(actual, target));

    public static bool IsUnder(decimal actual, decimal target) => Classify(actual, target) == Thieu;
    public static bool IsOver(decimal actual, decimal target) => Classify(actual, target) == Vuot;
}
