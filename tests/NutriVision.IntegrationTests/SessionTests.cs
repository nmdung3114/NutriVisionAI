namespace NutriVision.IntegrationTests;

/// <summary>Phiên đăng nhập: thu hồi refresh token và access token khi đổi/đặt lại mật khẩu, đăng xuất (BR-08).</summary>
[Collection("api")]
public class SessionTests(ApiFactory f) : IntegrationTestBase(f)
{
    private const string Pw = "Passw0rd1";
    private const string NewPw = "NewPassw0rd";

    private static async Task<string> Refresh(ApiClient c, string token, int expectStatus = 200)
    {
        var r = await c.Post("/api/auth/refresh", new { refreshToken = token });
        Assert.Equal(expectStatus, r.Status);
        if (!r.Success) return token;
        c.AccessToken = r.Data.GetProperty("accessToken").GetString();
        c.RefreshToken = r.Data.GetProperty("refreshToken").GetString();
        return c.RefreshToken!;
    }

    [Fact] // mục 3: token đã xoay vòng không lách được khoảng ân hạn sau khi đổi mật khẩu
    public async Task Used_Refresh_Token_Rejected_After_Password_Change_On_Other_Device()
    {
        var (y, email) = await NewVerifiedUser(Pw, withProfile: false);
        var x = await LoginAs(email, Pw);
        var rx = x.RefreshToken!;
        await Refresh(x, rx); // rx → DaSuDung, có token thay thế

        var ok = await y.Post("/api/auth/change-password", new { matKhauHienTai = Pw, matKhauMoi = NewPw, xacNhanMatKhau = NewPw });
        Assert.True(ok.Success);

        Assert.Equal(401, (await x.Post("/api/auth/refresh", new { refreshToken = rx })).Status);
        Assert.Equal(401, (await x.Post("/api/auth/refresh", new { refreshToken = x.RefreshToken })).Status);
    }

    [Fact] // mục 3: tương tự với đặt lại mật khẩu qua email
    public async Task Used_Refresh_Token_Rejected_After_Password_Reset()
    {
        var (x, email) = await NewVerifiedUser(Pw, withProfile: false);
        var rx = x.RefreshToken!;
        await Refresh(x, rx);

        await NewClient().Post("/api/auth/forgot-password", new { email });
        var token = Factory.Email.TokenFor(email);
        Assert.True((await NewClient().Post("/api/auth/reset-password", new { token, matKhauMoi = NewPw, xacNhanMatKhau = NewPw })).Success);

        Assert.Equal(401, (await x.Post("/api/auth/refresh", new { refreshToken = rx })).Status);
        Assert.Equal(401, (await x.Post("/api/auth/refresh", new { refreshToken = x.RefreshToken })).Status);
    }

    [Fact] // mục 3: ân hạn chỉ tính theo token thay thế của chính token này, không theo token mới bất kỳ của người dùng
    public async Task Grace_Requires_Own_Successor_Not_Revoked()
    {
        var (x, email) = await NewVerifiedUser(Pw, withProfile: false);
        var rx = x.RefreshToken!;
        var rx1 = await Refresh(x, rx);
        Assert.True((await x.Post("/api/auth/logout", new { refreshToken = rx1 })).Success); // thu hồi token thay thế

        var z = await LoginAs(email, Pw); // có token mới khác của cùng người dùng trong 30 giây
        Assert.Equal(401, (await NewClient().Post("/api/auth/refresh", new { refreshToken = rx })).Status);
        // rx đã bị thu hồi cùng phiên khi đăng xuất → từ chối; phiên khác (z) không bị ảnh hưởng
        Assert.True((await z.Get("/api/auth/me")).Success);
    }
}
