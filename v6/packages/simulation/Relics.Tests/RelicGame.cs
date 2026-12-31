using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;

namespace Misfits.Relics.Tests;

/// <summary>A company with a relic room and a warehouse, and relics that do exactly what a test needs.</summary>
internal static class RelicGame
{
    public static readonly Line From = Line.Of("test/from");
    public static readonly Key<BuildingKind> Reliquary = new("reliquary"), Warehouse = new("warehouse");

    public static TestGame New(int tier = 1)
    {
        TestGame game = Company.New();
        game.Do(change =>
        {
            change.Place(Reliquary, tier, new(3, 0));
            change.Place(Warehouse, tier: 2, new(4, 0));
        });
        return game;
    }

    public static void BuyCombinator(this TestGame game)
    {
        game.Hold([("gold", 100_000), .. game.Now.Defs<Good>().Select(good => (good.Key.Name, 100_000.0))]);
        game.Must(new BuyUpgrade(new("warehouse/relic-combining-bench")));
    }

    /// <summary>One that is open and lies in the stock.</summary>
    public static Id<Relic> Has(this TestGame game, double star, double value, params (string Effect, double Star)[] effects)
    {
        Id<Relic> relic = default;
        game.Do(change => relic = RelicMaking.Add(change, change.Dice("test"), Company.Stars(star), Company.Much(value), effects.Select(one => new OwnEffect(new(one.Effect), Company.Stars(one.Star))).ToSeq(), From, isOpened: true));
        return relic;
    }
}
