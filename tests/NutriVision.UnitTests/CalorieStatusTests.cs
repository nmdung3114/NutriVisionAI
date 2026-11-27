using NutriVision.Application.Modules.Habits;
using NutriVision.Domain.Services;
using NutriVision.Domain.ValueObjects;
using Xunit;

namespace NutriVision.UnitTests;

public class CalorieStatusTests
{
    [Theory]
    [InlineData(0, "Thieu")]
    [InlineData(80, "Thieu")]
    [InlineData(85, "Thieu")]
    [InlineData(89.9, "Thieu")]
    [InlineData(90, "DatChuan")]
    [InlineData(100, "DatChuan")]
    [InlineData(110, "DatChuan")]
    [InlineData(110.1, "Vuot")]
    [InlineData(115, "Vuot")]
    public void Classify_Percent_Uses_Shared_90_110_Thresholds(decimal pct, string expected) =>
        Assert.Equal(expected, CalorieStatus.Classify(pct));

    [Fact]
    public void Classify_Actual_Target_Matches_Percent_And_Handles_Zero_Target()
    {
        Assert.Equal(CalorieStatus.Thieu, CalorieStatus.Classify(1700m, 2000m)); // 85%
        Assert.Equal(CalorieStatus.DatChuan, CalorieStatus.Classify(1800m, 2000m)); // 90%
        Assert.Equal(CalorieStatus.Vuot, CalorieStatus.Classify(2300m, 2000m)); // 115%
        Assert.Equal(CalorieStatus.DatChuan, CalorieStatus.Classify(500m, 0m));
        Assert.True(CalorieStatus.IsUnder(1700m, 2000m));
        Assert.True(CalorieStatus.IsOver(2300m, 2000m));
        Assert.False(CalorieStatus.IsOver(2200m, 2000m));
    }

    [Theory]
    [InlineData(1700, "CALO_LOW")]  // 85% → cùng kết luận "Thiếu" với dashboard
    [InlineData(1800, "CALO_OK")]
    [InlineData(2200, "CALO_OK")]
    [InlineData(2300, "CALO_HIGH")] // 115% → "Vượt"
    public void Weekly_Insight_Calorie_Verdict_Agrees_With_CalorieStatus(decimal calo, string code)
    {
        var week = Enumerable.Range(0, 7).Select(i => new InsightDay(new DateOnly(2026, 11, 1).AddDays(i),
            new NutritionValues(calo, 100, 250, 60, 30), 2000m, new Dictionary<string, decimal> { ["Sang"] = 500 })).ToList();
        var codes = WeeklyInsightRules.Build(week, []).Select(x => x.Ma).ToList();
        Assert.Contains(code, codes);
        Assert.Single(codes, c => c.StartsWith("CALO_"));
    }
}
