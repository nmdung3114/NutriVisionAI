namespace NutriVision.IntegrationTests;

[Collection("api")]
public class AdminStatsTests(ApiFactory f) : IntegrationTestBase(f)
{
    private static DateOnly Today => DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, TimeZoneInfo.FindSystemTimeZoneById("Asia/Ho_Chi_Minh")).DateTime);

    [Fact]
    public async Task Statistics_Honors_Range_And_Exposes_Ai_Accuracy_Denominator()
    {
        var admin = await LoginAdmin();
        var today = Today;
        var url = $"/api/admin/statistics?from={today.AddDays(-6):yyyy-MM-dd}&to={today:yyyy-MM-dd}";
        var before = await admin.Get(url);
        Assert.True(before.Success, before.Code);
        Assert.Equal(7, before.Data.GetProperty("aiTheoNgay").GetArrayLength());
        Assert.Equal(7, before.Data.GetProperty("buaAnTheoNgay").GetArrayLength());
        var n0 = before.Data.GetProperty("soBuaAIDaXacNhan").GetInt32();

        // Một bữa AI được xác nhận → mẫu số tỷ lệ chính xác tăng 1
        var (c, _) = await NewVerifiedUser();
        var scan = await c.Scan(ApiClient.Png(), "com.png", "Trua");
        Assert.True(scan.Success, scan.Code);
        var id = scan.Data.GetProperty("id").GetGuid();
        var ok = await c.Post($"/api/meals/{id}/confirm", new
        {
            loaiBuaAn = "Trua", tenMonAn = "Cơm tấm",
            thanhPhan = new[] { Comp("Cơm tấm", 300, "g", null, new { caloTren100g = 150, chatDamTren100g = 5, tinhBotTren100g = 25, chatBeoTren100g = 4, chatXoTren100g = 1 }) },
        });
        Assert.True(ok.Success, ok.Code);

        var after = (await admin.Get(url)).Data;
        Assert.Equal(n0 + 1, after.GetProperty("soBuaAIDaXacNhan").GetInt32());
        Assert.NotEqual(System.Text.Json.JsonValueKind.Null, after.GetProperty("tyLeAIChinhXacPhanTram").ValueKind);

        // Khoảng không chứa lượt AI nào → mẫu số 0, tỷ lệ null
        var old = (await admin.Get("/api/admin/statistics?from=2020-01-01&to=2020-01-31")).Data;
        Assert.Equal(0, old.GetProperty("soBuaAIDaXacNhan").GetInt32());
        Assert.Equal(System.Text.Json.JsonValueKind.Null, old.GetProperty("tyLeAIChinhXacPhanTram").ValueKind);
        Assert.Equal(31, old.GetProperty("aiTheoNgay").GetArrayLength());

        Assert.Equal(400, (await admin.Get($"/api/admin/statistics?from={today:yyyy-MM-dd}&to={today.AddDays(-1):yyyy-MM-dd}")).Status);
        Assert.Equal(400, (await admin.Get($"/api/admin/statistics?from={today.AddDays(-366):yyyy-MM-dd}&to={today:yyyy-MM-dd}")).Status);
        Assert.True((await admin.Get($"/api/admin/statistics?from={today.AddDays(-365):yyyy-MM-dd}&to={today:yyyy-MM-dd}")).Success);
    }
}
