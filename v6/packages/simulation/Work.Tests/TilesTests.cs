using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.TestCompany.Company;
using static Misfits.Work.Tests.WorkGame;

namespace Misfits.Work.Tests;

public sealed class TilesTests
{
    [Theory]
    [InlineData(1, 5.25, 10.50)]
    [InlineData(2, 5.77, 11.54)]
    public void ATileTakesAWeekOfABeginner(int tier, double aTile, double inAll)
    {
        TestGame game = With(Farm, tier);
        game.Works(Farmer, 3);
        Assert.Equal([Much(aTile), Much(aTile)], game.TilesOf(Farm).Select(tile => tile.Makes));
        game.Run();
        Assert.Equal(Much(inAll), game.Held("vegetables"));
    }

    [Fact]
    public void TheLeastAbleWhoCanWorksFirst()
    {
        TestGame game = With(Kitchen, 3, new("kitchen/seat-cook"), new("kitchen/bread"));
        Id<Unit> beginner = game.Works(Cook, 1), good = game.Works(Cook, 6);
        game.Paints(Kitchen, "bread", "gruel/grain", "gruel/grain");
        game.Hold(("grain", 100), ("eggs", 100), ("water", 100));
        Assert.Equal([[good], [beginner], [good]], game.TilesOf(Kitchen).Select(tile => tile.By.ToArray()));
        Assert.Equal(Much(1.5), game.Now.PlanOf(Kitchen)!.Wasted);
    }

    [Fact]
    public void ATileIsPassedOverWhenNobodyHasTheLevel()
    {
        TestGame game = With(Kitchen, 3, new Key<UpgradeKind>("kitchen/bread"));
        game.Works(Cook, 5);
        game.Paints(Kitchen, "bread", null);
        game.Hold([.. game.Now.Defs<Good>().Select(good => (good.Key.Name, 100.0))]);
        Assert.Equal([TileStop.NobodyAble, TileStop.Empty], game.TilesOf(Kitchen).Select(tile => tile.Stop));
    }

    [Fact]
    public void WhatRunsOutFillsATileInPart()
    {
        TestGame game = New(Tailor);
        game.Works(new(Tailor, "tailor"), 3);
        game.Hold(("flax", 0.5));
        Seq<TileWeek> tiles = game.TilesOf(Tailor);
        Assert.Equal((new Share(85_700), Much(5), TileStop.GoodsShort), (tiles[0].Filled, tiles[0].Makes, tiles[0].Stop));
        Assert.Equal((Share.None, TileStop.GoodsShort), (tiles[1].Filled, tiles[1].Stop));
        Assert.Equal(new Key<Good>("flax"), Assert.Single(tiles[1].Missing));
        Assert.Equal(Much(1.14), game.Now.PlanOf(Tailor)!.Wasted);
        Seq<Fact> facts = game.Run();
        Assert.Equal((Much(5), Much(0)), (game.Held("linen"), game.Held("flax")));
        Assert.Equal(new TileStarved(Tailor, new("linen"), [new("flax")]), Assert.Single(facts.OfType<TileStarved>()));
        // Two whole tiles would have made 11.67 and needed a tenth of it.
        BookPage flax = game.Now.ThisWeek(Holdings.Of(new("flax")));
        Assert.Equal((Much(0.5), Much(1.16)), (flax.Used, flax.Wanted));
    }

    [Fact]
    public void ItStopsAtTheNumberThePlayerWants()
    {
        TestGame game = New(Farm);
        game.Works(Farmer, 3);
        game.Hold(("vegetables", 38));
        game.Do(change => change.HasAutoWithLimits(Farm));
        game.Must(new MakeUntil(Farm, new("vegetables"), Much(40)));
        Assert.Equal((new Share(38_100), Much(2), TileStop.Reached), (game.TilesOf(Farm)[0].Filled, game.TilesOf(Farm)[0].Makes, game.TilesOf(Farm)[0].Stop));
        Assert.Equal(Share.None, game.TilesOf(Farm)[1].Filled);
        game.Run();
        Assert.Equal(Much(40), game.Held("vegetables"));
        game.Must(new MakeUntil(Farm, new("vegetables"), Until: null));
        Assert.Equal(Share.All, game.TilesOf(Farm)[1].Filled);
    }

    [Fact]
    public void TheFarmMakesNoFoodInWinter()
    {
        TestGame game = With(Farm, 1, new Key<UpgradeKind>("farm/flax"));
        game.Works(Farmer, 3);
        game.Paints(Farm, "vegetables", "vegetables", "flax");
        game.WaitFor("winter");
        Assert.Equal([TileStop.OutOfSeason, TileStop.OutOfSeason, TileStop.None], game.TilesOf(Farm).Select(tile => tile.Stop));
        Assert.Equal(Much(5.25), game.TilesOf(Farm)[2].Makes);
    }

    [Fact]
    public void ABuildingFindsWhatThoseBeforeItMade()
    {
        TestGame game = New(Workshop);
        game.Works(Laborer, 1);
        game.Works(new(Workshop, "carpenter"), 1);
        game.Hold(("wood", 3));
        game.Run();
        // 3 and the 5.25 of the Work Yard, less 0.189 for each plank; without them it would be 3 less 1.22.
        Assert.Equal((Much(6.47), Much(7.03)), (game.Held("planks"), game.Held("wood")));
    }

    [Fact]
    public void WithoutPeopleNothingIsMade()
    {
        TestGame game = New(Farm);
        Assert.Equal([TileStop.NobodyHere, TileStop.NobodyHere], game.TilesOf(Farm).Select(tile => tile.Stop));
        Assert.Empty(game.Run().OfType<Made>());
        Assert.Equal(Much(0), game.Now.Output(Farm));
    }

    [Fact]
    public void ANewBuildingHasPaintAndABoughtTileTakesTheLast()
    {
        TestGame game = With(Farm, 1, new Key<UpgradeKind>("farm/flax"));
        Key<Recipe> vegetables = new("farm/vegetables"), flax = new("farm/flax");
        Assert.Equal([vegetables, vegetables], game.Now.PaintingOf(Farm).Tiles.Values);
        game.Must(new Paint(Farm, 1, flax));
        game.Must(new BuyTiles([new(Farm, 2)]));
        Assert.Equal([vegetables, flax, flax, flax], game.Now.PaintingOf(Farm).Tiles.Values);
        game.SaveAndLoad();
        Assert.Equal([vegetables, flax, flax, flax], game.Now.PaintingOf(Farm).Tiles.Values);
    }

    [Fact]
    public void OnlyWhatTheBuildingKnowsCanBePainted()
    {
        TestGame game = New(Farm);
        Assert.Equal("work/cant-make", game.Refused(new Paint(Farm, 0, new("farm/flax"))));
        Assert.Equal("work/cant-make", game.Refused(new Paint(Farm, 0, new("tailor/linen"))));
        Assert.Equal("work/auto-not-bought", game.Refused(new SetAuto(Farm, IsAuto: true)));
        Assert.Equal("work/no-such-tile", game.Refused(new Paint(Farm, 2, new("farm/vegetables"))));
        game.Do(change => change.HasAutoWithLimits(Farm));
        Assert.Equal("work/cant-make", game.Refused(new MakeUntil(Farm, new("flax"), Much(3))));
        Assert.Equal("work/less-than-nothing", game.Refused(new MakeUntil(Farm, new("vegetables"), Much(-1))));
    }

    [Fact]
    public void OnlyTilesThatWouldBeWorkedAreMissing()
    {
        TestGame game = New(Farm);
        game.Works(Farmer, 6);
        Assert.Equal((Much(1.5), 2), (game.Now.PlanOf(Farm)!.Wasted, game.Now.MissingTiles(Farm)));
        game.Hold(("gold", 21));
        game.Must(new BuyTiles([new(Farm, game.Now.MissingTiles(Farm))]));
        Assert.Equal((Much(0), Much(0), 0), (game.Held("gold"), game.Now.PlanOf(Farm)!.Wasted, game.Now.MissingTiles(Farm)));
    }

    /// <summary>Each makes what its good is short of and takes half a week for it, so for the work of one more week there can be two more tiles.</summary>
    [Fact]
    public void TilesThatStopEarlyAreMissedToo()
    {
        TestGame game = With(Farm, 2, new("farm/flax"), new("farm/grain"), new("farm/fruit"));
        game.Hold(("gold", 1000));
        game.Must(new BuyAuto(Farm));
        game.Do(change => change.HasAutoWithLimits(Farm));
        game.Works(Farmer, 3);
        foreach (string good in new[] { "vegetables", "flax", "grain", "fruit" }) game.Must(new MakeUntil(Farm, new(good), Much(3)));
        int missing = game.Now.MissingTiles(Farm);
        Assert.Equal(2, missing);
        game.Must(new BuyTiles([new(Farm, missing)]));
        Assert.Equal((4, 0), (game.TilesOf(Farm).Count(tile => tile.Makes > Amount.Zero), game.Now.MissingTiles(Farm)));
    }

    [Fact]
    public void AFourthTileOfAGoodThatIsGoneIsNotMissing()
    {
        TestGame game = New(Tailor);
        game.Works(new(Tailor, "tailor"), 6);
        game.Hold(("flax", 0.5));
        Assert.Equal((Much(2.64), 0), (game.Now.PlanOf(Tailor)!.Wasted, game.Now.MissingTiles(Tailor)));
    }

    [Fact]
    public void WhatWasMadeOnceIsRemembered()
    {
        TestGame game = New(Farm);
        game.Works(Farmer, 1);
        Assert.False(game.Now.EverMade(new("vegetables")));
        Assert.Equal(new GoodFirstMade(new("vegetables"), 1), Assert.Single(game.Run().OfType<GoodFirstMade>()));
        game.NextWeek();
        Assert.Empty(game.Run().OfType<GoodFirstMade>());
        Assert.True(game.Now.Holds([new MadeGood(new("vegetables"))], Cast.Nobody));
        Assert.False(game.Now.Holds([new MadeGood(new("wood"))], Cast.Nobody));
        Assert.True(game.Now.Holds([new MadeGoodOfTier(1)], Cast.Nobody));
        Assert.False(game.Now.Holds([new MadeGoodOfTier(2)], Cast.Nobody));
        Assert.False(game.Now.Holds([new MadeGoodOutOfAnother()], Cast.Nobody));
        Assert.Equal(1, game.Now.FirstMadeIn(new("vegetables")));
        Amount made = game.Now.MadeInAll(new("vegetables"));
        Assert.True(made > game.Now.Output(Farm));
        Assert.True(game.Now.Holds([new MadeGood(new("vegetables")) { AtLeast = made }], Cast.Nobody));
        Assert.False(game.Now.Holds([new MadeGood(new("vegetables")) { AtLeast = made + Amount.Of(1) }], Cast.Nobody));
    }
}
