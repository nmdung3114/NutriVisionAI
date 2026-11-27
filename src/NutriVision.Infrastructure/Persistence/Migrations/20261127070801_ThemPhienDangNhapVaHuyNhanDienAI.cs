using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace NutriVision.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ThemPhienDangNhapVaHuyNhanDienAI : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "MaPhien",
                table: "TokenLamMoi",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AddColumn<Guid>(
                name: "TokenThayTheId",
                table: "TokenLamMoi",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "DaHuy",
                table: "LichSuNhanDienAI",
                type: "bit",
                nullable: false,
                defaultValue: false);

            // Refresh token cũ: mỗi token coi là một phiên riêng.
            migrationBuilder.Sql("UPDATE [TokenLamMoi] SET [MaPhien] = [Id]");

            migrationBuilder.CreateIndex(
                name: "IX_TokenLamMoi_MaPhien",
                table: "TokenLamMoi",
                column: "MaPhien");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_TokenLamMoi_MaPhien",
                table: "TokenLamMoi");

            migrationBuilder.DropColumn(
                name: "MaPhien",
                table: "TokenLamMoi");

            migrationBuilder.DropColumn(
                name: "TokenThayTheId",
                table: "TokenLamMoi");

            migrationBuilder.DropColumn(
                name: "DaHuy",
                table: "LichSuNhanDienAI");
        }
    }
}
