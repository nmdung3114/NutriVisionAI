using System.Text.Json;

namespace NutriVision.IntegrationTests;

[Collection("api")]
public class ReportTests(ApiFactory f) : IntegrationTestBase(f)
{
    private static DateOnly Today => DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, TimeZoneInfo.FindSystemTimeZoneById("Asia/Ho_Chi_Minh")).DateTime);

    [Fact]
    public async Task Seven_Days_At_85_Percent_Are_Reported_As_Low_Everywhere()
    {
        var (c, _) = await NewVerifiedUser(); // mục tiêu 2000 kcal
        var today = Today;
        for (var i = 0; i < 7; i++)
            await HabitTests.LogMeal(c, today.AddDays(-i), "Trua", 1700, dam: 85, bot: 210, beo: 57, xo: 30); // 85%

        var from = today.AddDays(-6).ToString("yyyy-MM-dd");
        var r = await c.Get($"/api/reports?from={from}&to={today:yyyy-MM-dd}");
        Assert.True(r.Success, r.Code);
        var d = r.Data;
        Assert.Equal("Thap", d.GetProperty("danhGia").GetProperty("calo").GetString());
        Assert.Equal(7, d.GetProperty("soNgayThieuNangLuong").GetInt32());
        Assert.Equal(0, d.GetProperty("soNgayVuotMucTieu").GetInt32());
        var texts = d.GetProperty("khuyenNghi").EnumerateArray().Select(x => x.GetProperty("noiDung").GetString() ?? "").ToList();
        Assert.DoesNotContain(texts, t => t.Contains("Tuyệt vời"));
        Assert.Contains(texts, t => t.Contains("7/7 ngày") && t.Contains("dưới 90%"));

        // Dashboard, lịch tháng và nhận xét tuần cùng kết luận "thiếu"
        Assert.Equal("Thieu", (await c.Get("/api/dashboard")).Data.GetProperty("homNay").GetProperty("trangThai").GetString());
        var cal = (await c.Get($"/api/dashboard/calendar?nam={today.Year}&thang={today.Month}")).Data;
        var todayCell = cal.GetProperty("ngay").EnumerateArray().Single(x => x.GetProperty("ngay").GetString() == today.ToString("yyyy-MM-dd"));
        Assert.Equal("Thieu", todayCell.GetProperty("trangThai").GetString());
        var codes = (await c.Get("/api/dashboard/insights")).Data.GetProperty("nhanXet").EnumerateArray().Select(x => x.GetProperty("ma").GetString()).ToList();
        Assert.Contains("CALO_LOW", codes);
        Assert.DoesNotContain("CALO_OK", codes);
    }

    [Fact]
    public async Task Days_Within_90_110_Get_Praise()
    {
        var (c, _) = await NewVerifiedUser();
        var today = Today;
        for (var i = 0; i < 3; i++)
            await HabitTests.LogMeal(c, today.AddDays(-i), "Trua", 1900, dam: 95, bot: 240, beo: 63, xo: 30); // 95%

        var r = await c.Get($"/api/reports?from={today.AddDays(-2):yyyy-MM-dd}&to={today:yyyy-MM-dd}");
        Assert.Equal("DatChuan", r.Data.GetProperty("danhGia").GetProperty("calo").GetString());
        Assert.Equal(0, r.Data.GetProperty("soNgayThieuNangLuong").GetInt32());
        Assert.Contains(r.Data.GetProperty("khuyenNghi").EnumerateArray(), x => x.GetProperty("noiDung").GetString()!.Contains("Tuyệt vời"));
    }
}
