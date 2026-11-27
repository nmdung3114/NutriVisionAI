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

    [Fact] // mục 12: hủy nháp / dọn nháp giữ lại lịch sử nhận diện AI
    public async Task Cancelling_Draft_Keeps_AI_History_Marked_Cancelled()
    {
        var (c, _) = await NewVerifiedUser();
        var uid = await UserId(c);
        Factory.Vision.Next = FakeVisionClient.Default;
        var draft = await c.Scan(ApiClient.Png(), "huy.png");
        Assert.True(draft.Success, draft.Code);
        var did = draft.Data.GetProperty("id").GetGuid();
        var url = draft.Data.GetProperty("hinhAnhUrl").GetString()!;

        Assert.True((await c.Delete($"/api/meals/{did}/cancel")).Success);
        Assert.Equal(404, (await c.Get($"/api/meals/{did}")).Status);
        Assert.Equal(404, (await c.Send(HttpMethod.Get, url, auth: false)).Status); // ảnh vẫn bị xóa

        var logs = await InDb(db => db.LichSuNhanDienAIs.AsNoTracking().Where(l => l.NguoiDungId == uid).ToListAsync());
        var log = Assert.Single(logs);
        Assert.Null(log.BuaAnId);
        Assert.True(log.DaHuy);
        Assert.Equal("Cơm tấm sườn", log.TenMonAIDoan);
        Assert.NotNull(log.PhanHoiAIGoc);
        Assert.True(log.NgayCapNhat >= log.NgayTao);
        Assert.False(await InDb(db => db.BuaAns.AnyAsync(b => b.Id == did)));

        // Bữa được xác nhận thì không bị đánh dấu hủy
        var draft2 = await c.Scan(ApiClient.Png(), "giu.png");
        var id2 = draft2.Data.GetProperty("id").GetGuid();
        var riceId = (await c.Get($"/api/foods?q={Uri.EscapeDataString("cơm trắng")}&take=1")).Data[0].GetProperty("id").GetGuid();
        Assert.True((await c.Post($"/api/meals/{id2}/confirm", new { loaiBuaAn = "Trua", tenMonAn = "Cơm", thanhPhan = new[] { Comp("Cơm", 1, "chén", riceId) } })).Success);
        var kept = await InDb(db => db.LichSuNhanDienAIs.AsNoTracking().SingleAsync(l => l.BuaAnId == id2));
        Assert.False(kept.DaHuy);

        // Job dọn nháp quá hạn cũng giữ lịch sử AI
        var draft3 = await c.Scan(ApiClient.Png(), "bo-quen.png");
        var id3 = draft3.Data.GetProperty("id").GetGuid();
        var logId3 = await InDb(async db =>
        {
            var b = await db.BuaAns.SingleAsync(x => x.Id == id3);
            b.NgayTao = b.NgayTao.AddDays(-3);
            await db.SaveChangesAsync();
            return (await db.LichSuNhanDienAIs.SingleAsync(l => l.BuaAnId == id3)).Id;
        });
        await InDb(async db =>
        {
            using var scope = Factory.Services.CreateScope();
            return await scope.ServiceProvider.GetRequiredService<NutriVision.Application.Modules.Meals.IMealService>().CleanupAbandonedDraftsAsync();
        });
        Assert.False(await InDb(db => db.BuaAns.AnyAsync(b => b.Id == id3)));
        var log3 = await InDb(db => db.LichSuNhanDienAIs.AsNoTracking().SingleAsync(l => l.Id == logId3));
        Assert.Null(log3.BuaAnId);
        Assert.True(log3.DaHuy);
    }

    [Fact] // mục 7: sửa cân nặng ở Hồ sơ ghi vào nhật ký cân nặng của hôm nay
    public async Task Profile_Weight_Change_Upserts_Todays_Weight_Log()
    {
        var (c, _) = await NewVerifiedUser(); // hồ sơ 55 kg
        var w0 = (await c.Get("/api/weight")).Data;
        Assert.Equal(0, w0.GetProperty("danhSach").GetArrayLength()); // tạo hồ sơ lần đầu: chưa ghi nhật ký (hiện tại lấy từ hồ sơ)
        Assert.Equal(55m, w0.GetProperty("hienTai").GetDecimal());

        Assert.True((await c.Put("/api/profile", Profile(57.5m, 2000))).Success);
        var w1 = (await c.Get("/api/weight")).Data;
        Assert.Equal(57.5m, w1.GetProperty("hienTai").GetDecimal());
        var list = w1.GetProperty("danhSach").EnumerateArray().ToList();
        Assert.Single(list); // cùng ngày → cập nhật, không ghi trùng
        Assert.Equal(Today.ToString("yyyy-MM-dd"), list[0].GetProperty("ngay").GetString());
        Assert.Equal(57.5m, list[0].GetProperty("canNang").GetDecimal());
        Assert.Equal(57.5m, (await c.Get("/api/profile")).Data.GetProperty("canNang").GetDecimal());

        // Lưu hồ sơ không đổi cân nặng: không ghi đè ghi chú đã nhập ở trang Cân nặng
        Assert.True((await c.Post("/api/weight", new { canNang = 57.5, ghiChu = "sáng nay" })).Success);
        Assert.True((await c.Put("/api/profile", Profile(57.5m, 2100))).Success);
        var w2 = (await c.Get("/api/weight")).Data.GetProperty("danhSach").EnumerateArray().Single();
        Assert.Equal("sáng nay", w2.GetProperty("ghiChu").GetString());
    }
}
