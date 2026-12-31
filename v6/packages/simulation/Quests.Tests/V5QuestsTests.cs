using System.Text.Json;
using Misfits.Core;
using Misfits.Fight;
using Misfits.TestCompany;
using Misfits.Testing;
using Xunit;

namespace Misfits.Quests.Tests;

/// <summary>What v5's own code (tools/content/v5/quests.mts) says a quest is worth, beside ours.</summary>
public sealed class V5QuestsTests
{
    private sealed record V5(V5Worth[] Worths, V5Smaller[] Smaller);
    private sealed record V5Worth(string Difficulty, int Size, int Hazards, int Level, int Tier, double Gold);
    private sealed record V5Smaller(int Size, int Fights, double H, double Becomes);

    private static readonly V5 All = JsonSerializer.Deserialize<V5>(File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "v5-quests.json")), new JsonSerializerOptions(JsonSerializerDefaults.Web))!;

    [Theory]
    [InlineData(1)]
    [InlineData(4)]
    public void AQuestIsWorthAsMuch(int tier)
    {
        TestGame game = Company.With(Questing.WarRoom, tier);
        Assert.All(All.Worths.Where(one => one.Tier == tier), one =>
        {
            Amount gold = game.Now.BudgetOf(game.Now.Def(new Key<QuestShape>(one.Difficulty)), one.Size, game.Now.WorkOnQuest(one.Level), one.Hazards, Share.All);
            // Ours rounds what somebody gets done to hundredths.
            Assert.Equal(one.Gold, gold.Hundredths / 100.0, 0.5 + one.Gold * 0.004);
        });
    }

    [Fact]
    public void AHazardBeforeTheLastFightIsAsMuchSmaller()
    {
        Reading now = Company.New().Now;
        Assert.All(All.Smaller, one => Assert.Equal(one.Becomes, now.InLastFight(new((long)(one.H * Share.Whole)), one.Size, one.Fights).Parts / (double)Share.Whole, 0.00002));
    }
}
