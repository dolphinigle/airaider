using System.Text.Json;
using Misfits.Core;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Xunit;

namespace Misfits.Finds.Tests;

/// <summary>Many pulls by v5's own code (tools/content/v5/loot.mts) beside many of ours: everything comes as often.</summary>
public sealed class V5LootTests
{
    private const int Pulls = 5_000;

    private sealed record V5(V5Pulls[] Pulls, V5People[] People);
    private sealed record V5Pulls(string Difficulty, int Level, int Budget, string[] Stands, string[] Wanted, string[] Unwanted, int Pulls, SortedDictionary<string, int> First, SortedDictionary<string, int> Second, double Gold);
    private sealed record V5People(string Difficulty, int Level, double[][] Chances);

    private static readonly V5 All = JsonSerializer.Deserialize<V5>(File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "v5-loot.json")), new JsonSerializerOptions(JsonSerializerDefaults.Web))!;

    public static TheoryData<int> Cases => [.. Enumerable.Range(0, All.Pulls.Length)];

    [Theory, MemberData(nameof(Cases))]
    public void LootComesAsOftenAsInV5(int number)
    {
        V5Pulls v5 = All.Pulls[number];
        TestGame game = Looting.FortWith(v5.Stands);
        PullOrder order = new(Amount.Of(v5.Budget), new(v5.Difficulty), v5.Level)
        {
            Wanted = v5.Wanted.Select(row => new Key<LootRow>(row)).ToSeq(),
            WantedTimes = 4,
            Unwanted = v5.Unwanted.Select(row => new Key<LootRow>(row)).ToSeq(),
            UnwantedTimes = Share.Percent(20),
        };
        Seq<Loot>[] pulls = game.Many(Pulls, (change, dice) => change.Now.Pull(dice, order));

        AreAsOften(v5.First, v5.Pulls, pulls.Select(loot => NameOf(loot, 0) ?? "gold"));
        AreAsOften(v5.Second, v5.First.Where(one => one.Key != "gold").Sum(one => one.Value), pulls.Where(loot => NameOf(loot, 0) is not null).Select(loot => NameOf(loot, 1) ?? "none"));
        double gold = pulls.Average(loot => loot.OfType<HoldingLoot>().Where(one => one.What == Holdings.Gold).Sum(one => (double)one.HowMuch.Hundredths) / 100);
        Assert.Equal(v5.Gold, gold, v5.Budget * 0.04);
    }

    /// <summary>What of it isn't gold, in its order.</summary>
    private static string? NameOf(Seq<Loot> loot, int at) => loot.Where(one => one.Rarity is not null).Skip(at).Select(Looting.NameOf).FirstOrDefault();

    /// <summary>Within five times what chance alone does to so many.</summary>
    private static void AreAsOften(SortedDictionary<string, int> v5, int ofV5, IEnumerable<string> names)
    {
        string[] ours = [.. names];
        ILookup<string, string> byName = ours.ToLookup(name => name);
        foreach (string name in v5.Keys.Union(byName.Select(same => same.Key)))
        {
            double was = v5.GetValueOrDefault(name) / (double)ofV5, isNow = byName[name].Count() / (double)ours.Length, together = Math.Max(was, isNow);
            Assert.True(Math.Abs(was - isNow) < 5 * Math.Sqrt(together * (1.0 / ofV5 + 1.0 / ours.Length)), $"{name}: {was:P2} in v5, {isNow:P2} here");
        }
    }

    /// <summary>Exactly, by the odds and not by throwing.</summary>
    [Fact]
    public void PeopleHaveAsManyStarsAsInV5()
    {
        Reading now = Company.New().Now;
        FindNumbers numbers = now.The<FindNumbers>();
        foreach (V5People v5 in All.People)
        {
            LootOdds odds = now.OddsOf(new(v5.Difficulty));
            var ours = now.StarsFor(now.OrdinaryWorkAt(v5.Level) * odds.Throws)
                .GroupBy(one => Math.Clamp(one.Star.Halves + odds.MoreHalfStars, numbers.LeastStar.Halves, odds.Most.Halves), one => one.Chance.Parts).ToDictionary(same => same.Key / 2.0, same => same.Sum());
            Assert.All(v5.Chances, one => Assert.Equal(one[1], ours.GetValueOrDefault(one[0]), 60.0));
        }
    }
}
