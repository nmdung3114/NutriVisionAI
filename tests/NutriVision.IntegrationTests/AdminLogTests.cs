using System.Text.Json;

namespace NutriVision.IntegrationTests;

[Collection("api")]
public class AdminLogTests(ApiFactory f) : IntegrationTestBase(f)
{
    private static List<JsonElement> Items(Resp r) => r.Data.GetProperty("items").EnumerateArray().ToList();

    [Fact]
    public async Task Logs_Filter_By_Email_Includes_Actions_By_And_On_That_User()
    {
        var (_, email) = await NewVerifiedUser(withProfile: false);
        var (_, other) = await NewVerifiedUser(withProfile: false);
        var admin = await LoginAdmin();
        var id = (await admin.Get($"/api/admin/users?q={email}")).Data.GetProperty("items")[0].GetProperty("id").GetString();
        Assert.True((await admin.Put($"/api/admin/users/{id}/status", new { trangThai = "LOCKED", lyDo = "kiểm thử" })).Success);
        Assert.True((await admin.Put($"/api/admin/users/{id}/status", new { trangThai = "ACTIVE" })).Success);

        // Email không phân biệt hoa/thường, có khoảng trắng thừa
        var r = await admin.Get($"/api/admin/logs?pageSize=100&email={Uri.EscapeDataString("  " + email.ToUpperInvariant() + " ")}");
        Assert.True(r.Success, r.Code);
        var items = Items(r);
        var types = items.Select(x => x.GetProperty("loaiHanhDong").GetString()).ToHashSet();
        Assert.Contains("DANG_KY", types);               // người đó thực hiện
        Assert.Contains("DANG_NHAP", types);
        Assert.Contains("ADMIN_KHOA_TAI_KHOAN", types);  // admin khóa người đó (người đó là đối tượng)
        Assert.Contains("ADMIN_MO_KHOA_TAI_KHOAN", types);
        Assert.All(items, x => Assert.True(
            x.GetProperty("emailNguoiThucHien").GetString() == email || x.GetProperty("idDoiTuong").GetString() == id,
            x.GetRawText()));
        Assert.DoesNotContain(items, x => x.GetProperty("emailNguoiThucHien").GetString() == other);

        // Lọc theo userId (giữ tương thích) cũng gồm thao tác quản trị tác động lên người đó
        var byId = Items(await admin.Get($"/api/admin/logs?pageSize=100&userId={id}"));
        Assert.Contains(byId, x => x.GetProperty("loaiHanhDong").GetString() == "ADMIN_KHOA_TAI_KHOAN");

        // Kết hợp với loại hành động
        var locks = Items(await admin.Get($"/api/admin/logs?email={email}&loai=ADMIN_KHOA_TAI_KHOAN"));
        Assert.Single(locks);

        // Email không tồn tại → danh sách rỗng, không lỗi
        var none = await admin.Get("/api/admin/logs?email=khongco@test.vn");
        Assert.True(none.Success);
        Assert.Empty(Items(none));

        Assert.Equal(400, (await admin.Get($"/api/admin/logs?email={new string('a', 300)}")).Status);
    }
}
