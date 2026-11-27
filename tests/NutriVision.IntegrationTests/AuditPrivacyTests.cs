using System.Globalization;
using System.Text.Json;
using NutriVision.Application.Abstractions;
using NutriVision.Application.Common;
using Xunit;

namespace NutriVision.IntegrationTests;

/// <summary>BR-46/47, AC-59: nhật ký hệ thống không chứa dữ liệu sức khỏe/bữa ăn mà admin đọc được.</summary>
public class AuditPrivacyTests(ApiFactory f) : IntegrationTestBase(f)
{
    private static DateOnly Today => DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, TimeZoneInfo.FindSystemTimeZoneById("Asia/Ho_Chi_Minh")).DateTime);

    private async Task<List<JsonElement>> LogsOf(ApiClient admin, string userId)
    {
        var r = await admin.Get($"/api/admin/logs?userId={userId}&pageSize=100");
        Assert.True(r.Success, r.Code);
        return r.Data.GetProperty("items").EnumerateArray().ToList();
    }

    [Fact]
    public async Task Admin_Logs_Do_Not_Contain_Meal_Names_Calories_Body_Metrics_Or_Weight()
    {
        var (c, email) = await NewVerifiedUser();
        var tag = Guid.NewGuid().ToString("N")[..8];
        var tenTay = $"Bánh bí mật {tag}";
        var tenSua = $"Bún riêng tư {tag}";
        var tenAI = $"Món AI kín {tag}";
        var tenXacNhan = $"Cơm xác nhận {tag}";

        // Hồ sơ: lấy BMI/BMR/TDEE thật để kiểm tra không lọt vào nhật ký
        var hs = await c.Put("/api/profile", new { hoTen = "Người Test", ngaySinh = "1990-03-03", gioiTinh = "Nam", chieuCao = 173, canNang = 68.4, mucDoVanDong = "VuaPhai" });
        Assert.True(hs.Success, hs.Code);
        var metrics = new[] { "chiSoBMI", "chiSoBMR", "chiSoTDEE" }.Select(k => hs.Data.GetProperty(k).GetDecimal()).ToList();

        // Bữa nhập tay 777 kcal → sửa → ăn lại → xóa
        var mealId = await HabitTests.LogMeal(c, Today, "Trua", 777, ten: tenTay);
        var edit = await c.Put($"/api/meals/{mealId}", new
        {
            loaiBuaAn = "Trua", ngayAn = Today.ToString("yyyy-MM-dd"), tenMonAn = tenSua,
            thanhPhan = new[] { Comp(tenSua, 500, "g", null, new { caloTren100g = 133.3, chatDamTren100g = 4, tinhBotTren100g = 10, chatBeoTren100g = 2, chatXoTren100g = 1 }) },
        });
        Assert.True(edit.Success, edit.Code);
        var rep = await c.Post($"/api/meals/{mealId}/repeat", new { });
        Assert.True(rep.Success, rep.Code);
        Assert.True((await c.Delete($"/api/meals/{mealId}")).Success);

        // Quét ảnh AI → xác nhận
        Factory.Vision.Next = () => new VisionResult(true, new VisionDish(tenAI, 0.9m, [new VisionIngredient($"Nguyên liệu {tag}", 321)]), null, 400, "{}");
        try
        {
            var scan = await c.Scan(ApiClient.Png(), "a.png", "Toi");
            Assert.True(scan.Success, scan.Code);
            var sid = scan.Data.GetProperty("id").GetGuid();
            var ok = await c.Post($"/api/meals/{sid}/confirm", new
            {
                loaiBuaAn = "Toi", tenMonAn = tenXacNhan,
                thanhPhan = new[] { Comp($"Nguyên liệu {tag}", 321, "g", null, new { caloTren100g = 150, chatDamTren100g = 5, tinhBotTren100g = 20, chatBeoTren100g = 5, chatXoTren100g = 1 }) },
            });
            Assert.True(ok.Success, ok.Code);
        }
        finally { Factory.Vision.Next = FakeVisionClient.Default; }

        // Cân nặng 63,7 kg → xóa
        var w = await c.Post("/api/weight", new { ngay = Today.AddDays(-2).ToString("yyyy-MM-dd"), canNang = 63.7 });
        Assert.True(w.Success, w.Code);
        var wid = w.Data.GetProperty("danhSach").EnumerateArray().Single(x => x.GetProperty("canNang").GetDecimal() == 63.7m).GetProperty("id").GetGuid();
        Assert.True((await c.Delete($"/api/weight/{wid}")).Success);

        var admin = await LoginAdmin();
        var userId = (await admin.Get($"/api/admin/users?q={email}")).Data.GetProperty("items")[0].GetProperty("id").GetString()!;
        var logs = await LogsOf(admin, userId);
        var types = logs.Select(x => x.GetProperty("loaiHanhDong").GetString()).ToHashSet();
        foreach (var t in new[] { "CAP_NHAT_HO_SO", "XAC_NHAN_BUA_AN", "SUA_BUA_AN", "XOA_BUA_AN", "NHAN_DIEN_AI", "GHI_CAN_NANG", "XOA_CAN_NANG" })
            Assert.Contains(t, types);

        var details = string.Join("\n", logs.Select(x => x.GetProperty("chiTiet").GetString() ?? ""));
        var forbidden = new List<string> { tag, "kcal", "777", "BMI", "BMR", "TDEE", "kg", "63.7", "63,7", "68.4", "68,4", "321" };
        foreach (var m in metrics)
        {
            forbidden.Add(m.ToString(CultureInfo.InvariantCulture));
            forbidden.Add(m.ToString(new CultureInfo("vi-VN")));
        }
        foreach (var s in forbidden)
            Assert.DoesNotContain(s, details, StringComparison.OrdinalIgnoreCase);
        // Đối tượng vẫn nhận dạng được qua IdDoiTuong
        Assert.Contains(logs, x => x.GetProperty("idDoiTuong").GetString() == mealId.ToString());
        Assert.Contains(logs, x => x.GetProperty("idDoiTuong").GetString() == wid.ToString() && x.GetProperty("loaiHanhDong").GetString() == "XOA_CAN_NANG");
    }

    [Fact]
    public async Task Correct_Password_On_Admin_Locked_Account_Is_Audited()
    {
        var (_, email) = await NewVerifiedUser(withProfile: false);
        var admin = await LoginAdmin();
        var id = (await admin.Get($"/api/admin/users?q={email}")).Data.GetProperty("items")[0].GetProperty("id").GetString()!;
        Assert.True((await admin.Put($"/api/admin/users/{id}/status", new { trangThai = "LOCKED", lyDo = "kiểm thử" })).Success);

        Assert.Equal(ErrorCodes.AccountDisabled, (await NewClient().Login(email, "Passw0rd1")).Code);

        var logs = await LogsOf(admin, id);
        Assert.Contains(logs, x => x.GetProperty("loaiHanhDong").GetString() == "DANG_NHAP_THAT_BAI"
                                   && (x.GetProperty("chiTiet").GetString() ?? "").Contains("bị khóa"));
    }
}
