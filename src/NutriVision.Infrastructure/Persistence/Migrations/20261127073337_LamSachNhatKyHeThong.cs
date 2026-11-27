using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace NutriVision.Infrastructure.Persistence.Migrations
{
    /// <summary>
    /// Làm sạch nhật ký hệ thống ghi trước khi ẩn dữ liệu sức khỏe (BR-46/47): bỏ tên món, kcal,
    /// BMI/BMR/TDEE, cân nặng khỏi ChiTiet. Chỉ đổi dữ liệu, không đổi schema; Down cố ý không khôi phục.
    /// </summary>
    public partial class LamSachNhatKyHeThong : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            var unicode = migrationBuilder.ActiveProvider == "Microsoft.EntityFrameworkCore.SqlServer" ? "N" : "";
            foreach (var sql in AuditPrivacyScrub.Statements(unicode)) migrationBuilder.Sql(sql);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Không khôi phục: dữ liệu cá nhân đã bị xóa khỏi nhật ký là cố ý.
        }
    }
}
