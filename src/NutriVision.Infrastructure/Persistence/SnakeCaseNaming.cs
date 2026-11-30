using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;

namespace NutriVision.Infrastructure.Persistence;

/// <summary>
/// Đặt tên bảng/cột/khóa/chỉ mục trong CSDL theo kiểu chữ thường + gạch dưới (chuẩn PostgreSQL):
/// <c>BuaAn.TongCalo</c> → <c>bua_an.tong_calo</c>, <c>LichSuNhanDienAI</c> → <c>lich_su_nhan_dien_ai</c>.
/// Code C# giữ nguyên tên tiếng Việt PascalCase; chỉ tên trong CSDL thay đổi. Áp dụng cho mọi provider.
/// </summary>
public static partial class SnakeCaseNaming
{
    [GeneratedRegex("(?<=[a-z0-9])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])|(?<=[a-z])(?=[0-9])")]
    private static partial Regex WordBoundary();

    public static string ToSnake(string name) => WordBoundary().Replace(name, "_").Replace("__", "_").ToLowerInvariant();

    public static void UseSnakeCaseNames(this ModelBuilder modelBuilder)
    {
        foreach (var entity in modelBuilder.Model.GetEntityTypes())
        {
            var table = entity.GetTableName();
            if (table is null) continue;
            entity.SetTableName(ToSnake(table));

            var store = StoreObjectIdentifier.Table(entity.GetTableName()!, entity.GetSchema());
            foreach (var p in entity.GetProperties())
            {
                var col = p.GetColumnName(store);
                if (col is not null) p.SetColumnName(ToSnake(col));
            }
            foreach (var k in entity.GetKeys())
                if (k.GetName() is { } n) k.SetName(ToSnake(n));
            foreach (var fk in entity.GetForeignKeys())
                if (fk.GetConstraintName() is { } n) fk.SetConstraintName(ToSnake(n));
            foreach (var ix in entity.GetIndexes())
                if (ix.GetDatabaseName() is { } n) ix.SetDatabaseName(ToSnake(n));
        }
    }
}
