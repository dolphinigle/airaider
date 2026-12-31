using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Needs.Tests;

/// <summary>What the tests of needs ask of a company: people who change no number by themselves, and a week of eating.</summary>
internal static class NeedGame
{
    public static readonly Key<BuildingKind> MessHall = new("mess-hall"), Tavern = new("tavern"), Bathhouse = new("bathhouse"), ThrallMess = new("thrall-mess"), DisciplineYard = new("discipline-yard"), CaptiveYard = new("captive-yard");
    public static readonly Key<UpgradeKind> FruitBasket = new("mess-hall/fruit-basket");
    public static readonly Key<Good> Vegetables = new("vegetables"), Fruit = new("fruit"), Water = new("water"), Wood = new("wood");
    public static readonly Key<Need> Food = new("food"), Drink = new("drink"), Hygiene = new("hygiene");

    /// <summary>A module of the test's own that gives one bonus to everybody.</summary>
    public sealed class Giving(string stat, Bonus bonus) : Module
    {
        public override void Add(Registry to) => to.Gives((_, asked) => asked.Name == stat ? [bonus] : []);
    }

    public static Bonus ForEverybody(long plus = 0, int percent = 0) => new(Line.Of("test/bonus"), new WholeGame()) { Plus = plus, Share = Share.Percent(percent) };

    public static void Stands(this TestGame game, params (Key<BuildingKind> Building, int Tier)[] buildings) => game.Do(change =>
    {
        foreach ((Key<BuildingKind> building, int tier) in buildings)
            change.Place(building, tier, change.Now.Def(building).Stands == Fort.Stands.OnGround ? change.Now.PlacesFor(building)[0] : change.Now.Openable().First(place => place.Floor < Spot.Ground));
    });

    /// <summary>People of this level, whose one skill has no work in these tests.</summary>
    public static Id<Unit>[] Plain(this TestGame game, Standing standing, int howMany, int level) => [.. Enumerable.Range(0, howMany).Select(_ => game.JoinsPlain(standing, "lore", level))];

    /// <summary>A week, as far as it is about needs.</summary>
    public static Seq<Fact> EatAndFeel(this TestGame game)
    {
        List<Fact> told = [];
        foreach (Step building in game.Now.Run()) told.AddRange(game.Do(building));
        foreach (Step step in new[] { NeedsModule.Use, NeedsModule.CountHunger, NeedsModule.SetSpirits }) told.AddRange(game.Do(step));
        return told.ToSeq();
    }

    public static Amount Points(this TestGame game, Id<Unit> unit)
    {
        (Amount points, Seq<Entry> why) = game.Now.SpiritsNow(unit);
        Xunit.Assert.Equal(points, why.Aggregate(Amount.Zero, (sum, one) => sum + one.Amount));
        return points;
    }
}
