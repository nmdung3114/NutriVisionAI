using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using NutriVision.Infrastructure.Persistence;
using Xunit;

namespace NutriVision.UnitTests;

public class SqliteSchemaUpgraderTests
{
    [Fact]
    public async Task Recreates_missing_table_and_indexes_without_touching_existing_data()
    {
        await using var conn = new SqliteConnection("Data Source=:memory:");
        await conn.OpenAsync();
        var options = new DbContextOptionsBuilder<ApplicationDbContext>().UseSqlite(conn).Options;
        await using var db = new ApplicationDbContext(options);
        await db.Database.EnsureCreatedAsync();

        // Giả lập CSDL cũ: thiếu bảng NhatKyHeThong, nhưng bảng khác đã có dữ liệu.
        await db.Database.ExecuteSqlRawAsync("""INSERT INTO "thuc_pham_tham_chieu" ("id","ma_thuc_pham","ten_thuc_pham","nhom_thuc_pham","don_vi_chuan","khoi_luong_chuan","calo_tren_100g","chat_dam_tren_100g","tinh_bot_tren_100g","chat_beo_tren_100g","chat_xo_tren_100g","dang_hoat_dong") VALUES ('11111111-1111-1111-1111-111111111111','X','Món X','Khac','g',100,100,1,1,1,1,1)""");
        await db.Database.ExecuteSqlRawAsync("""DROP TABLE "nhat_ky_he_thong" """);

        var created = await SqliteSchemaUpgrader.CreateMissingTablesAsync(db, NullLogger.Instance);

        Assert.Equal(["nhat_ky_he_thong"], created);
        Assert.Equal(1, await db.ThucPhamThamChieus.CountAsync());
        Assert.Equal(0, await db.NhatKyHeThongs.CountAsync()); // bảng dùng được
        var indexes = await db.Database.SqlQueryRaw<string>("""SELECT name AS "Value" FROM sqlite_master WHERE type='index' AND tbl_name='nhat_ky_he_thong'""").ToListAsync();
        Assert.NotEmpty(indexes);
        Assert.Empty(await SqliteSchemaUpgrader.CreateMissingTablesAsync(db, NullLogger.Instance)); // chạy lại: không làm gì
    }

    [Fact]
    public async Task Adds_missing_column_and_backfills_NgayCapNhat_from_NgayTao()
    {
        await using var conn = new SqliteConnection("Data Source=:memory:");
        await conn.OpenAsync();
        await using var db = new ApplicationDbContext(new DbContextOptionsBuilder<ApplicationDbContext>().UseSqlite(conn).Options);
        await db.Database.EnsureCreatedAsync();
        await db.Database.ExecuteSqlRawAsync("""DROP INDEX "ix_lich_su_nhan_dien_ai_ngay_cap_nhat" """);
        await db.Database.ExecuteSqlRawAsync("""ALTER TABLE "lich_su_nhan_dien_ai" DROP COLUMN "ngay_cap_nhat" """);
        await db.Database.ExecuteSqlRawAsync("""INSERT INTO "nguoi_dung" ("id","email","email_da_xac_thuc","mat_khau_hash","ho_ten","trang_thai","vai_tro","so_lan_dang_nhap_sai","ngay_tao","ngay_cap_nhat") VALUES ('22222222-2222-2222-2222-222222222222','a@b.c',1,'x','A','ACTIVE','USER',0,1,1)""");
        await db.Database.ExecuteSqlRawAsync("""INSERT INTO "lich_su_nhan_dien_ai" ("id","nguoi_dung_id","duong_dan_hinh_anh","nguoi_dung_co_sua","da_huy","ngay_tao") VALUES ('33333333-3333-3333-3333-333333333333','22222222-2222-2222-2222-222222222222','a.jpg',0,0,638000000000000000)""");

        await SqliteSchemaUpgrader.CreateMissingTablesAsync(db, NullLogger.Instance);

        var v = await db.Database.SqlQueryRaw<long>("""SELECT "ngay_cap_nhat" AS "Value" FROM "lich_su_nhan_dien_ai" """).SingleAsync();
        Assert.Equal(638000000000000000, v);
    }

    [Fact]
    public async Task Adds_MaPhien_to_old_refresh_tokens_using_token_Id()
    {
        await using var conn = new SqliteConnection("Data Source=:memory:");
        await conn.OpenAsync();
        await using var db = new ApplicationDbContext(new DbContextOptionsBuilder<ApplicationDbContext>().UseSqlite(conn).Options);
        await db.Database.EnsureCreatedAsync();
        await db.Database.ExecuteSqlRawAsync("""DROP INDEX "ix_token_lam_moi_ma_phien" """);
        await db.Database.ExecuteSqlRawAsync("""ALTER TABLE "token_lam_moi" DROP COLUMN "ma_phien" """);
        await db.Database.ExecuteSqlRawAsync("""INSERT INTO "nguoi_dung" ("id","email","email_da_xac_thuc","mat_khau_hash","ho_ten","trang_thai","vai_tro","so_lan_dang_nhap_sai","ngay_tao","ngay_cap_nhat") VALUES ('22222222-2222-2222-2222-222222222222','a@b.c',1,'x','A','ACTIVE','USER',0,1,1)""");
        await db.Database.ExecuteSqlRawAsync("""INSERT INTO "token_lam_moi" ("id","nguoi_dung_id","ma_token","thoi_gian_het_han","da_su_dung","da_thu_hoi","ngay_tao") VALUES ('44444444-4444-4444-4444-444444444444','22222222-2222-2222-2222-222222222222','h',1,0,0,1)""");

        await SqliteSchemaUpgrader.CreateMissingTablesAsync(db, NullLogger.Instance);

        var t = await db.TokenLamMois.AsNoTracking().SingleAsync();
        Assert.Equal(t.Id, t.MaPhien);
    }
}
