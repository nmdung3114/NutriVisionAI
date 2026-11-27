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
}
