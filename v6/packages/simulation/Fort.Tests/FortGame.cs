using Misfits.Core;
using Misfits.Modules;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;

namespace Misfits.Fort.Tests;

/// <summary>A fort to try things with. Its rows speak of all systems, so all are there.</summary>
internal static class FortGame
{
    private static readonly TestGame Model = new(GameModules.All());

    public static readonly Key<BuildingKind> Gate = new("gate"), Dormitory = new("dormitory"), WorkYard = new("work-yard"), WarRoom = new("war-room"), Farm = new("farm"),
        Kitchen = new("kitchen"), Prison = new("prison"), Mine = new("mine"), Port = new("port"), Tavern = new("tavern"), Reliquary = new("reliquary"), Warehouse = new("warehouse"),
        Smithy = new("smithy"), Embassy = new("embassy");
    public static readonly Seq<Key<BuildingKind>> Four = [Dormitory, WorkYard, Gate, WarRoom];

    /// <summary>Not even the ground is open.</summary>
    public static TestGame Bare() => Model.Again();

    /// <summary>As a company finds it: 0 the dormitory, 1 the work yard, 2 the gate, the war room upstairs at 1.</summary>
    public static TestGame Started(params (string What, double HowMuch)[] held)
    {
        TestGame game = Bare();
        game.Do(change => change.Found(Four));
        game.Hold(held);
        return game;
    }

    /// <summary>Its first week is over, so it may grow; all of the ground is open, and there is enough of everything.</summary>
    public static TestGame Rich()
    {
        TestGame game = Started();
        game.Do(change =>
        {
            change.OpenAllOfTheGround();
            change.HasHadItsFirstWeek();
        });
        game.Hold([("gold", 1_000_000), ("prestige", 1_000_000), .. game.Now.Defs<Good>().Select(good => (good.Key.Name, 1_000_000.0))]);
        return game;
    }

    /// <summary>One building stands there at this tier, on the ground at 3 or, if it can't, below.</summary>
    public static TestGame With(this TestGame game, Key<BuildingKind> building, int tier)
    {
        game.Do(change => change.Place(building, tier, At(3, change.Now.Def(building).Stands == Stands.BelowGround ? -1 : 0)));
        return game;
    }

    public static void Hold(this TestGame game, params (string What, double HowMuch)[] held) => game.Do(change =>
    {
        foreach ((string what, double howMuch) in held) change.SetHeld(new(what), Much(howMuch));
    });

    public static Amount Held(this TestGame game, string what) => game.Now.Held(new(what));
    public static Amount Much(double howMuch) => new((long)Math.Round(howMuch * 100));
    public static Spot At(int column, int floor) => new(column, floor);

    /// <summary>
    /// With exactly its price it can be done and nothing is left; with a hundredth less of any part of it, it is refused and nothing has changed.
    /// </summary>
    public static Seq<Fact> PaysExactly(this TestGame game, Command command, params (string What, double HowMuch)[] price)
    {
        foreach ((string what, double howMuch) in price)
        {
            game.Hold(price);
            game.Hold((what, what == "gold" ? howMuch - 1 : howMuch - 0.01));
            Reading before = game.Now;
            Xunit.Assert.Equal("stock/short-of", game.Refused(command));
            Xunit.Assert.Same(before, game.Now);
        }
        game.Hold(price);
        Seq<Fact> told = game.Must(command);
        foreach ((string what, _) in price) Xunit.Assert.Equal(Amount.Zero, game.Now.Free(new(what)));
        return told;
    }
}
