using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace NutriVision.Infrastructure.Persistence;

/// <summary>Dùng cho `dotnet ef migrations`: migration được sinh cho PostgreSQL (provider chính của hệ thống).</summary>
public class DesignTimeDbContextFactory : IDesignTimeDbContextFactory<ApplicationDbContext>
{
    public ApplicationDbContext CreateDbContext(string[] args)
    {
        var cs = Environment.GetEnvironmentVariable("NUTRIVISION_POSTGRES")
                 ?? "Host=localhost;Port=5433;Database=nutrivision;Username=nutrivision;Password=placeholder";
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseNpgsql(cs, o => o.MigrationsAssembly(typeof(ApplicationDbContext).Assembly.FullName).MigrationsHistoryTable("ef_migrations_history"))
            .Options;
        return new ApplicationDbContext(options);
    }
}
