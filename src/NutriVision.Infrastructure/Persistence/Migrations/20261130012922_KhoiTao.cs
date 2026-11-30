using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace NutriVision.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class KhoiTao : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "nguoi_dung",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    email = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                    email_da_xac_thuc = table.Column<bool>(type: "boolean", nullable: false),
                    mat_khau_hash = table.Column<string>(type: "text", nullable: false),
                    ho_ten = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    trang_thai = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    vai_tro = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    so_lan_dang_nhap_sai = table.Column<int>(type: "integer", nullable: false),
                    thoi_gian_het_han_khoa = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    token_xac_thuc_email = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: true),
                    thoi_gian_het_han_xac_thuc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    token_dat_lai_mat_khau = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: true),
                    thoi_gian_het_han_dat_lai = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    ngay_tao = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    ngay_cap_nhat = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_nguoi_dung", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "thuc_pham_tham_chieu",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    ma_thuc_pham = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    ten_thuc_pham = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    nhom_thuc_pham = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    don_vi_chuan = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    khoi_luong_chuan = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    calo_tren_100g = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    chat_dam_tren_100g = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    tinh_bot_tren_100g = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    chat_beo_tren_100g = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    chat_xo_tren_100g = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    dang_hoat_dong = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_thuc_pham_tham_chieu", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "bua_an",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    nguoi_dung_id = table.Column<Guid>(type: "uuid", nullable: false),
                    loai_bua_an = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    ngay_an = table.Column<DateOnly>(type: "date", nullable: false),
                    thoi_gian_ghi_nhan = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    ten_mon_an = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    duong_dan_hinh_anh = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    tong_calo = table.Column<decimal>(type: "numeric(7,2)", precision: 7, scale: 2, nullable: false),
                    tong_chat_dam = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    tong_tinh_bot = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    tong_chat_beo = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    tong_chat_xo = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    tao_tu_ai = table.Column<bool>(type: "boolean", nullable: false),
                    da_xac_nhan = table.Column<bool>(type: "boolean", nullable: false),
                    da_xoa = table.Column<bool>(type: "boolean", nullable: false),
                    ngay_tao = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    ngay_cap_nhat = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_bua_an", x => x.id);
                    table.ForeignKey(
                        name: "fk_bua_an_nguoi_dung_nguoi_dung_id",
                        column: x => x.nguoi_dung_id,
                        principalTable: "nguoi_dung",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ho_so_nguoi_dung",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    nguoi_dung_id = table.Column<Guid>(type: "uuid", nullable: false),
                    ngay_sinh = table.Column<DateOnly>(type: "date", nullable: false),
                    gioi_tinh = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    chieu_cao = table.Column<decimal>(type: "numeric(5,2)", precision: 5, scale: 2, nullable: false),
                    can_nang = table.Column<decimal>(type: "numeric(5,2)", precision: 5, scale: 2, nullable: false),
                    muc_do_van_dong = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    chi_so_bmi = table.Column<decimal>(type: "numeric(4,2)", precision: 4, scale: 2, nullable: false),
                    chi_so_bmr = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    chi_so_tdee = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    muc_tieu_calo = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    duong_dan_anh_dai_dien = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    ngay_cap_nhat = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_ho_so_nguoi_dung", x => x.id);
                    table.ForeignKey(
                        name: "fk_ho_so_nguoi_dung_nguoi_dung_nguoi_dung_id",
                        column: x => x.nguoi_dung_id,
                        principalTable: "nguoi_dung",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "nhat_ky_can_nang",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    nguoi_dung_id = table.Column<Guid>(type: "uuid", nullable: false),
                    ngay = table.Column<DateOnly>(type: "date", nullable: false),
                    can_nang = table.Column<decimal>(type: "numeric(5,2)", precision: 5, scale: 2, nullable: false),
                    ghi_chu = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    ngay_tao = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    ngay_cap_nhat = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_nhat_ky_can_nang", x => x.id);
                    table.ForeignKey(
                        name: "fk_nhat_ky_can_nang_nguoi_dung_nguoi_dung_id",
                        column: x => x.nguoi_dung_id,
                        principalTable: "nguoi_dung",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "nhat_ky_he_thong",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    nguoi_dung_thuc_hien_id = table.Column<Guid>(type: "uuid", nullable: true),
                    loai_hanh_dong = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    bang_tac_dong = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    id_doi_tuong = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    chi_tiet = table.Column<string>(type: "text", nullable: true),
                    dia_chi_ip = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    ngay_tao = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_nhat_ky_he_thong", x => x.id);
                    table.ForeignKey(
                        name: "fk_nhat_ky_he_thong_nguoi_dung_nguoi_dung_thuc_hien_id",
                        column: x => x.nguoi_dung_thuc_hien_id,
                        principalTable: "nguoi_dung",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "nhat_ky_nuoc_uong",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    nguoi_dung_id = table.Column<Guid>(type: "uuid", nullable: false),
                    ngay = table.Column<DateOnly>(type: "date", nullable: false),
                    luong_ml = table.Column<int>(type: "integer", nullable: false),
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

            migrationBuilder.CreateTable(
                name: "token_lam_moi",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    nguoi_dung_id = table.Column<Guid>(type: "uuid", nullable: false),
                    ma_token = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    thoi_gian_het_han = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    da_su_dung = table.Column<bool>(type: "boolean", nullable: false),
                    da_thu_hoi = table.Column<bool>(type: "boolean", nullable: false),
                    ngay_tao = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    ma_phien = table.Column<Guid>(type: "uuid", nullable: false),
                    token_thay_the_id = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_token_lam_moi", x => x.id);
                    table.ForeignKey(
                        name: "fk_token_lam_moi_nguoi_dung_nguoi_dung_id",
                        column: x => x.nguoi_dung_id,
                        principalTable: "nguoi_dung",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "tong_hop_dinh_duong_ngay",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    nguoi_dung_id = table.Column<Guid>(type: "uuid", nullable: false),
                    ngay = table.Column<DateOnly>(type: "date", nullable: false),
                    tong_calo = table.Column<decimal>(type: "numeric(7,2)", precision: 7, scale: 2, nullable: false),
                    tong_chat_dam = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    tong_tinh_bot = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    tong_chat_beo = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    tong_chat_xo = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    so_bua_an_da_ghi = table.Column<int>(type: "integer", nullable: false),
                    muc_tieu_calo_ngay = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    ngay_cap_nhat = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_tong_hop_dinh_duong_ngay", x => x.id);
                    table.ForeignKey(
                        name: "fk_tong_hop_dinh_duong_ngay_nguoi_dung_nguoi_dung_id",
                        column: x => x.nguoi_dung_id,
                        principalTable: "nguoi_dung",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "lich_su_nhan_dien_ai",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    nguoi_dung_id = table.Column<Guid>(type: "uuid", nullable: false),
                    bua_an_id = table.Column<Guid>(type: "uuid", nullable: true),
                    duong_dan_hinh_anh = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    phan_hoi_ai_goc = table.Column<string>(type: "text", nullable: true),
                    ten_mon_ai_doan = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    ten_mon_nguoi_dung_chot = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    do_tin_cay = table.Column<decimal>(type: "numeric(4,3)", precision: 4, scale: 3, nullable: true),
                    nguoi_dung_co_sua = table.Column<bool>(type: "boolean", nullable: false),
                    thoi_gian_xu_ly_ms = table.Column<int>(type: "integer", nullable: true),
                    da_huy = table.Column<bool>(type: "boolean", nullable: false),
                    ngay_tao = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    ngay_cap_nhat = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_lich_su_nhan_dien_ai", x => x.id);
                    table.ForeignKey(
                        name: "fk_lich_su_nhan_dien_ai_bua_an_bua_an_id",
                        column: x => x.bua_an_id,
                        principalTable: "bua_an",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "fk_lich_su_nhan_dien_ai_nguoi_dung_nguoi_dung_id",
                        column: x => x.nguoi_dung_id,
                        principalTable: "nguoi_dung",
                        principalColumn: "id");
                });

            migrationBuilder.CreateTable(
                name: "thanh_phan_bua_an",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    bua_an_id = table.Column<Guid>(type: "uuid", nullable: false),
                    thuc_pham_tham_chieu_id = table.Column<Guid>(type: "uuid", nullable: true),
                    ten_thanh_phan = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    khau_phan = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    don_vi_tinh = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    khoi_luong_quy_doi_gram = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    luong_calo = table.Column<decimal>(type: "numeric(7,2)", precision: 7, scale: 2, nullable: false),
                    luong_chat_dam = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    luong_tinh_bot = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    luong_chat_beo = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false),
                    luong_chat_xo = table.Column<decimal>(type: "numeric(6,2)", precision: 6, scale: 2, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_thanh_phan_bua_an", x => x.id);
                    table.ForeignKey(
                        name: "fk_thanh_phan_bua_an_bua_an_bua_an_id",
                        column: x => x.bua_an_id,
                        principalTable: "bua_an",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "fk_thanh_phan_bua_an_thuc_pham_tham_chieu_thuc_pham_tham_chieu_id",
                        column: x => x.thuc_pham_tham_chieu_id,
                        principalTable: "thuc_pham_tham_chieu",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateIndex(
                name: "ix_bua_an_nguoi_dung_id_ngay_an",
                table: "bua_an",
                columns: new[] { "nguoi_dung_id", "ngay_an" });

            migrationBuilder.CreateIndex(
                name: "ix_ho_so_nguoi_dung_nguoi_dung_id",
                table: "ho_so_nguoi_dung",
                column: "nguoi_dung_id",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_lich_su_nhan_dien_ai_bua_an_id",
                table: "lich_su_nhan_dien_ai",
                column: "bua_an_id",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_lich_su_nhan_dien_ai_ngay_cap_nhat",
                table: "lich_su_nhan_dien_ai",
                column: "ngay_cap_nhat");

            migrationBuilder.CreateIndex(
                name: "ix_lich_su_nhan_dien_ai_nguoi_dung_id",
                table: "lich_su_nhan_dien_ai",
                column: "nguoi_dung_id");

            migrationBuilder.CreateIndex(
                name: "ix_nguoi_dung_email",
                table: "nguoi_dung",
                column: "email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_nguoi_dung_token_dat_lai_mat_khau",
                table: "nguoi_dung",
                column: "token_dat_lai_mat_khau");

            migrationBuilder.CreateIndex(
                name: "ix_nguoi_dung_token_xac_thuc_email",
                table: "nguoi_dung",
                column: "token_xac_thuc_email");

            migrationBuilder.CreateIndex(
                name: "ix_nhat_ky_can_nang_nguoi_dung_id_ngay",
                table: "nhat_ky_can_nang",
                columns: new[] { "nguoi_dung_id", "ngay" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_nhat_ky_he_thong_ngay_tao",
                table: "nhat_ky_he_thong",
                column: "ngay_tao");

            migrationBuilder.CreateIndex(
                name: "ix_nhat_ky_he_thong_nguoi_dung_thuc_hien_id",
                table: "nhat_ky_he_thong",
                column: "nguoi_dung_thuc_hien_id");

            migrationBuilder.CreateIndex(
                name: "ix_nhat_ky_nuoc_uong_nguoi_dung_id_ngay",
                table: "nhat_ky_nuoc_uong",
                columns: new[] { "nguoi_dung_id", "ngay" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_thanh_phan_bua_an_bua_an_id",
                table: "thanh_phan_bua_an",
                column: "bua_an_id");

            migrationBuilder.CreateIndex(
                name: "ix_thanh_phan_bua_an_thuc_pham_tham_chieu_id",
                table: "thanh_phan_bua_an",
                column: "thuc_pham_tham_chieu_id");

            migrationBuilder.CreateIndex(
                name: "ix_thuc_pham_tham_chieu_ma_thuc_pham",
                table: "thuc_pham_tham_chieu",
                column: "ma_thuc_pham",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_token_lam_moi_ma_phien",
                table: "token_lam_moi",
                column: "ma_phien");

            migrationBuilder.CreateIndex(
                name: "ix_token_lam_moi_ma_token",
                table: "token_lam_moi",
                column: "ma_token",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_token_lam_moi_nguoi_dung_id",
                table: "token_lam_moi",
                column: "nguoi_dung_id");

            migrationBuilder.CreateIndex(
                name: "ix_tong_hop_dinh_duong_ngay_nguoi_dung_id_ngay",
                table: "tong_hop_dinh_duong_ngay",
                columns: new[] { "nguoi_dung_id", "ngay" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ho_so_nguoi_dung");

            migrationBuilder.DropTable(
                name: "lich_su_nhan_dien_ai");

            migrationBuilder.DropTable(
                name: "nhat_ky_can_nang");

            migrationBuilder.DropTable(
                name: "nhat_ky_he_thong");

            migrationBuilder.DropTable(
                name: "nhat_ky_nuoc_uong");

            migrationBuilder.DropTable(
                name: "thanh_phan_bua_an");

            migrationBuilder.DropTable(
                name: "token_lam_moi");

            migrationBuilder.DropTable(
                name: "tong_hop_dinh_duong_ngay");

            migrationBuilder.DropTable(
                name: "bua_an");

            migrationBuilder.DropTable(
                name: "thuc_pham_tham_chieu");

            migrationBuilder.DropTable(
                name: "nguoi_dung");
        }
    }
}
