using NutriVision.Domain.Common;

namespace NutriVision.Domain.Entities;

/// <summary>Refresh token (bảng TokenLamMoi). MaToken lưu hash SHA-256 của token thô.</summary>
public class TokenLamMoi : BaseEntity
{
    public Guid NguoiDungId { get; set; }
    public string MaToken { get; set; } = string.Empty;
    public DateTimeOffset ThoiGianHetHan { get; set; }
    public bool DaSuDung { get; set; }
    public bool DaThuHoi { get; set; }
    public DateTimeOffset NgayTao { get; set; }
    /// <summary>Mã phiên đăng nhập: giữ nguyên qua các lần xoay vòng refresh token, được đưa vào claim <c>sid</c> của access token.
    /// Phiên còn hiệu lực khi còn ít nhất một token của phiên chưa bị thu hồi.</summary>
    public Guid MaPhien { get; set; }
    /// <summary>Token được cấp thay thế khi token này được dùng để làm mới (null nếu chưa dùng).</summary>
    public Guid? TokenThayTheId { get; set; }

    public NguoiDung? NguoiDung { get; set; }

    public bool DangHieuLuc(DateTimeOffset now) => !DaSuDung && !DaThuHoi && ThoiGianHetHan > now;
}
