using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using NutriVision.Infrastructure.Persistence;

namespace NutriVision.IntegrationTests;

/// <summary>Toàn vẹn dữ liệu mà pipeline nạp tăng dần đọc: tổng hợp ngày, lịch sử AI, nhật ký cân nặng.</summary>
[Collection("api")]
public class DataIntegrityTests(ApiFactory f) : IntegrationTestBase(f)
{
    private static DateOnly Today => DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, TimeZoneInfo.FindSystemTimeZoneById("Asia/Ho_Chi_Minh")).DateTime);

    private static object Profile(decimal canNang, decimal mucTieu) =>
        new { hoTen = "Người Test", ngaySinh = "1998-05-20", gioiTinh = "Nu", chieuCao = 160, canNang, mucDoVanDong = "VuaPhai", mucTieuCalo = mucTieu };

    private static object MealBody(DateOnly ngay, decimal kcal) => new
    {
        loaiBuaAn = "Trua", ngayAn = ngay.ToString("yyyy-MM-dd"), tenMonAn = "Bữa test",
        thanhPhan = new[] { Comp("Bữa test", 500, "g", null, new { caloTren100g = kcal / 5, chatDamTren100g = 4, tinhBotTren100g = 10, chatBeoTren100g = 2, chatXoTren100g = 1 }) },
    };

    private async Task<Guid> UserId(ApiClient c) => (await c.Get("/api/auth/me")).Data.GetProperty("id").GetGuid();

    private async Task<T> InDb<T>(Func<ApplicationDbContext, Task<T>> f)
    {
        using var scope = Factory.Services.CreateScope();
        return await f(scope.ServiceProvider.GetRequiredService<ApplicationDbContext>());
    }

    private static JsonElement ReportDay(Resp rep, DateOnly d) =>
        rep.Data.GetProperty("theoNgay").EnumerateArray().Single(x => x.GetProperty("ngay").GetString() == d.ToString("yyyy-MM-dd"));

    [Fact] // mục 6: sửa bữa ngày cũ không ghi đè mục tiêu calo lịch sử
    public async Task Editing_Past_Meal_Keeps_Historical_Calorie_Target()
    {
        var (c, _) = await NewVerifiedUser(); // mục tiêu 2000
        var past = Today.AddDays(-3);
        var id = await HabitTests.LogMeal(c, past, "Trua", 800);
        Assert.True((await c.Put("/api/profile", Profile(55, 2600))).Success);

        var edit = await c.Put($"/api/meals/{id}", MealBody(past, 900));
        Assert.True(edit.Success, edit.Code);

        var rep = await c.Get($"/api/reports?from={past:yyyy-MM-dd}&to={past:yyyy-MM-dd}");
        var day = ReportDay(rep, past);
        Assert.Equal(900m, day.GetProperty("calo").GetDecimal());
        Assert.Equal(2000m, day.GetProperty("mucTieuCalo").GetDecimal());

        // Ngày mới ghi lần đầu lấy mục tiêu hiện tại
        var other = Today.AddDays(-2);
        await HabitTests.LogMeal(c, other, "Trua", 500);
        rep = await c.Get($"/api/reports?from={other:yyyy-MM-dd}&to={other:yyyy-MM-dd}");
        Assert.Equal(2600m, ReportDay(rep, other).GetProperty("mucTieuCalo").GetDecimal());
    }

    [Fact] // mục 13: xóa bữa cuối của ngày → giữ dòng tổng hợp với giá trị 0 (pipeline nạp tăng dần thấy thay đổi)
    public async Task Deleting_Last_Meal_Zeroes_Daily_Summary_Instead_Of_Deleting()
    {
        var (c, _) = await NewVerifiedUser();
        var uid = await UserId(c);
        var day = Today.AddDays(-1);
        var id = await HabitTests.LogMeal(c, day, "Trua", 700);
        var before = await InDb(db => db.TongHopDinhDuongNgays.AsNoTracking().SingleAsync(t => t.NguoiDungId == uid && t.Ngay == day));

        Assert.True((await c.Delete($"/api/meals/{id}")).Success);

        var after = await InDb(db => db.TongHopDinhDuongNgays.AsNoTracking().SingleOrDefaultAsync(t => t.NguoiDungId == uid && t.Ngay == day));
        Assert.NotNull(after);
        Assert.Equal(0, after.SoBuaAnDaGhi);
        Assert.Equal(0m, after.TongCalo);
        Assert.Equal(0m, after.TongChatDam);
        Assert.Equal(0m, after.TongTinhBot);
        Assert.Equal(0m, after.TongChatBeo);
        Assert.Equal(0m, after.TongChatXo);
        Assert.Equal(before.MucTieuCaloNgay, after.MucTieuCaloNgay);
        Assert.True(after.NgayCapNhat >= before.NgayCapNhat);

        // Mọi nơi đọc vẫn coi ngày 0 bữa là "chưa ghi"
        var dash = (await c.Get("/api/dashboard")).Data;
        Assert.False(dash.GetProperty("coDuLieu").GetBoolean());
        var point = dash.GetProperty("bayNgay").EnumerateArray().Single(x => x.GetProperty("ngay").GetString() == day.ToString("yyyy-MM-dd"));
        Assert.Equal(0, point.GetProperty("soBuaAn").GetInt32());
        Assert.Equal(0m, point.GetProperty("calo").GetDecimal());

        var cal = (await c.Get($"/api/dashboard/calendar?nam={day.Year}&thang={day.Month}")).Data;
        Assert.Equal(0, cal.GetProperty("soNgayCoDuLieu").GetInt32());

        var streak = (await c.Get("/api/dashboard/streak")).Data;
        Assert.Equal(0, streak.GetProperty("tongNgayGhiNhan").GetInt32());
        Assert.Equal(0, streak.GetProperty("chuoiHienTai").GetInt32());

        var insights = (await c.Get("/api/dashboard/insights")).Data;
        Assert.Equal(0, insights.GetProperty("soNgayCoDuLieu").GetInt32());

        var rep = (await c.Get($"/api/reports?from={day.AddDays(-6):yyyy-MM-dd}&to={day:yyyy-MM-dd}")).Data;
        Assert.Equal(0, rep.GetProperty("soNgayCoDuLieu").GetInt32());
        Assert.Equal(0, rep.GetProperty("tongSoBuaAn").GetInt32());

        var hist = (await c.Get("/api/meals")).Data;
        Assert.Equal(0, hist.GetProperty("tongHopNgay").GetArrayLength());

        // Ghi lại bữa cho ngày đó: dòng cũ được dùng lại
        await HabitTests.LogMeal(c, day, "Toi", 400);
        var again = await InDb(db => db.TongHopDinhDuongNgays.AsNoTracking().Where(t => t.NguoiDungId == uid && t.Ngay == day).ToListAsync());
        Assert.Single(again);
        Assert.Equal(400m, again[0].TongCalo);
        Assert.Equal(1, again[0].SoBuaAnDaGhi);
    }
}
