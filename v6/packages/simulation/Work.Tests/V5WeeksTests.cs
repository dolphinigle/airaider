using System.Collections.Immutable;
using System.Text.Json;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Work.Tests;

/// <summary>240 weeks of goods, thrown at random and planned by v5's own code (tools/content/v5/weeks.mts). Ours come to the same.</summary>
public sealed class V5WeeksTests
{
    /// <summary>A recipe is the good and what it is made of: "bones vegetables".</summary>
    private sealed record V5Week(string Building, bool Winter, int Auto, int Effectiveness, int[] Levels, string?[] Tiles, Dictionary<string, double> Stock, Dictionary<string, double> Used,
        Dictionary<string, int> Until, Dictionary<string, int> AtLeast, Dictionary<string, int> Priority, string[] Never, string?[] Painted, double[] Makes, double Wasted);

    // v5 counts on without rounding; ours has hundredths. The last tile lives on what those before it left, and a hundredth of honey is four of candles.
    private const double Near = 0.15;

    private static readonly JsonSerializerOptions Form = new(JsonSerializerDefaults.Web);
    private static readonly V5Week[] All = JsonSerializer.Deserialize<V5Week[]>(File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "v5-weeks.json")), Form)!;

    public static TheoryData<string> Buildings => [.. All.Select(week => week.Building).Distinct()];

    [Theory]
    [MemberData(nameof(Buildings))]
    public void WeeksOfGoodsComeOutAsInV5(string building)
    {
        foreach (bool winter in new[] { false, true })
        {
            TestGame game = Company.With(new(building), 4, [.. from upgrade in Company.New().Now.Defs<UpgradeKind>() where upgrade.Building.Name == building && upgrade.Group == UpgradeGroup.Makes select upgrade.Key]);
            game.WaitFor(winter ? "winter" : "spring");
            foreach (V5Week week in All.Where(week => week.Building == building && week.Winter == winter)) AssertSame(game, week);
        }
    }

    private static void AssertSame(TestGame game, V5Week week)
    {
        game.UsedLastWeek([.. week.Used.Select(used => (used.Key, used.Value))]);
        game.Hold([.. game.Now.Defs<Good>().Select(good => (good.Key.Name, week.Stock.GetValueOrDefault(good.Key.Name)))]);
        Building building = game.Now.Standing(new(week.Building))! with { AutoLevel = week.Auto };
        Dictionary<string, Key<Recipe>> recipes = game.Now.Defs<Recipe>().Where(recipe => recipe.Building == building.Kind).ToDictionary(Way, recipe => recipe.Key);
        Painting painting = new(week.Tiles.Index().Where(tile => tile.Item is not null).ToImmutableSortedDictionary(tile => tile.Index, tile => recipes[tile.Item!]), week.Auto > 0, [.. week.Never.Select(way => recipes[way])],
            week.Stock.Keys.ToImmutableSortedDictionary(good => new Key<Good>(good), good => new Limits(
                week.Until.TryGetValue(good, out int until) ? Amount.Of(until) : null, Amount.Of(week.AtLeast.GetValueOrDefault(good)), week.Priority.GetValueOrDefault(good, 1))));
        Seq<Worker> workers = week.Levels.Select((level, number) => new Worker(new Id<Unit>(number + 1), new("nature"), Amount.Of(level), new(100 + 50 * (level - 1)))).ToSeq();
        TilePlan plan = new TilePlanner(game.Now, building, painting, workers, new(Share.Percent(week.Effectiveness), Share.All, Share.All), new(game.Now)).Plan(week.Tiles.Length);

        string about = JsonSerializer.Serialize(week, Form);
        Assert.True(week.Painted.SequenceEqual(plan.Tiles.Select(tile => tile.Recipe is { } recipe ? Way(game.Now.Def(recipe)) : null)), $"Ours: {string.Join(", ", plan.Tiles)}\n{about}");
        foreach ((TileWeek ours, double makes) in plan.Tiles.Zip(week.Makes)) Assert.True(Math.Abs(ours.Makes.Hundredths / 100.0 - makes) < Near, $"Ours: {ours}, v5's: {makes}\n{about}");
        Assert.True(Math.Abs(plan.Wasted.Hundredths / 100.0 - week.Wasted) < Near, $"Ours wastes {plan.Wasted}\n{about}");
    }

    private static string Way(Recipe recipe) => string.Join(' ', recipe.From.Select(good => good.Name).Prepend(recipe.Makes.Name));
}
