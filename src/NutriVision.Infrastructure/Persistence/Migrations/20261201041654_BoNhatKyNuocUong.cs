using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace NutriVision.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class BoNhatKyNuocUong : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "nhat_ky_nuoc_uong");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "nhat_ky_nuoc_uong",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    nguoi_dung_id = table.Column<Guid>(type: "uuid", nullable: false),
                    luong_ml = table.Column<int>(type: "integer", nullable: false),
                    ngay = table.Column<DateOnly>(type: "date", nullable: false),
                    ngay_cap_nhat = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_nhat_ky_nuoc_uong", x => x.id);
                    table.CheckConstraint("ck_nhat_ky_nuoc_uong_luong_ml", "\"luong_ml\" >= 0 AND \"luong_ml\" <= 10000");
                    table.ForeignKey(
                        name: "fk_nhat_ky_nuoc_uong_nguoi_dung_nguoi_dung_id",
                        column: x => x.nguoi_dung_id,
                        principalTable: "nguoi_dung",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "ix_nhat_ky_nuoc_uong_nguoi_dung_id_ngay",
                table: "nhat_ky_nuoc_uong",
                columns: new[] { "nguoi_dung_id", "ngay" },
                unique: true);
        }
    }
}
