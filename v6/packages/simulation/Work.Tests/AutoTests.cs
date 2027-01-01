using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Xunit;
using static Misfits.TestCompany.Company;
using static Misfits.Work.Tests.WorkGame;

namespace Misfits.Work.Tests;

/// <summary>The work yard chooses between wood and water, for the work of two tiles.</summary>
public sealed class AutoTests
{
    private static readonly Key<Recipe> Wood = new("work-yard/wood"), Water = new("work-yard/water");

    [Fact]
    public void ItMakesWhatWillBeTheLeastLeft()
    {
        TestGame game = Yard(auto: 1);
        Assert.Equal([Wood, Water], game.TilesOf(WorkYard).Select(tile => tile.Recipe));
        game.Run();
        Assert.Equal((Much(35.77), Much(15.77)), (game.Held("wood"), game.Held("water")));
        Assert.Equal([Wood, Water], game.Now.PaintingOf(WorkYard).Tiles.Values);
    }

    [Fact]
    public void WhatIsUnderItsLimitComesFirst()
    {
        TestGame game = Yard(auto: 2);
        game.Must(new LowerLimit(WorkYard, new("wood"), Much(20)));
        Assert.Equal([Wood, Wood], game.TilesOf(WorkYard).Select(tile => tile.Recipe));
        game.Must(new LowerLimit(WorkYard, new("water"), Much(20)));
        game.Must(new Prioritize(WorkYard, new("water"), 2));
        Assert.Equal([Water, Water], game.TilesOf(WorkYard).Select(tile => tile.Recipe));
        Assert.Equal("work/no-such-priority", game.Refused(new Prioritize(WorkYard, new("water"), 4)));
    }

    [Fact]
    public void OnlyTheSecondStepKnowsLimits()
    {
        TestGame game = Yard(auto: 1);
        Assert.Equal("work/auto-not-bought", game.Refused(new LowerLimit(WorkYard, new("wood"), Much(20))));
        Assert.Equal("work/auto-not-bought", game.Refused(new Prioritize(WorkYard, new("wood"), 2)));
        Assert.Equal("work/auto-not-bought", game.Refused(new MakeUntil(WorkYard, new("wood"), Much(20))));
    }

    [Fact]
    public void WhatThePlayerCrossedOutIsNeverPainted()
    {
        TestGame game = Yard(auto: 1);
        game.Must(new AutoMay(Wood, May: false));
        Assert.Equal([Water, Water], game.TilesOf(WorkYard).Select(tile => tile.Recipe));
        game.Must(new AutoMay(Water, May: false));
        Assert.Equal([null, null], game.TilesOf(WorkYard).Select(tile => tile.Recipe));
        game.Must(new AutoMay(Wood, May: true));
        Assert.Equal([Wood, Wood], game.TilesOf(WorkYard).Select(tile => tile.Recipe));
    }

    [Fact]
    public void MakeUntilCountsWhatTheComingWeekUses()
    {
        TestGame game = Yard(auto: 2);
        game.Must(new MakeUntil(WorkYard, new("wood"), Much(8))); // 30 are there, 5 will be left
        Assert.Equal((Wood, Much(3), TileStop.Reached), (game.TilesOf(WorkYard)[0].Recipe, game.TilesOf(WorkYard)[0].Makes, game.TilesOf(WorkYard)[0].Stop));
        Assert.Equal(Water, game.TilesOf(WorkYard)[1].Recipe);
    }

    [Fact]
    public void ThePlayerPaintsAgainOnceItIsOff()
    {
        TestGame game = Yard(auto: 1);
        Assert.Equal("work/paints-by-itself", game.Refused(new Paint(WorkYard, 0, Water)));
        game.Run();
        game.Must(new SetAuto(WorkYard, IsAuto: false));
        game.Must(new Paint(WorkYard, 0, Water));
        Assert.Equal([Water, Water], game.TilesOf(WorkYard).Select(tile => tile.Recipe));
    }

    [Fact]
    public void OfTwoThatAreAsShortTheSimplerIsMade()
    {
        TestGame game = With(WorkYard, 2, new("work-yard/bricks"), new("work-yard/sand"));
        game.Works(Laborer, 6);
        game.Must(new BuyAuto(WorkYard));
        game.Must(new AutoMay(Wood, May: false));
        game.Hold(("clay", 100), ("coal", 100), ("wood", 100));
        Assert.Equal(new Key<Recipe>("work-yard/sand"), game.TilesOf(WorkYard)[0].Recipe);
        Assert.Equal(new Key<Recipe>("work-yard/bricks"), game.TilesOf(WorkYard)[1].Recipe);
    }

    [Fact]
    public void AMissingGoodIsToldOnlyIfTheFortHasHadIt()
    {
        TestGame game = With(Tailor, 2, new Key<UpgradeKind>("tailor/hats"));
        game.Works(new(Tailor, "tailor"), 3);
        game.Must(new BuyAuto(Tailor));
        Assert.Empty(game.Now.PlanOf(Tailor)!.PassedOver);
        game.Hold(("flax", 1));
        game.Do(change => change.Take(Holdings.Of(new("flax")), Much(1), Line.Of("test/lost")));
        Assert.Equal(new PassedOver(new("linen"), [new("flax")]), Assert.Single(game.Now.PlanOf(Tailor)!.PassedOver));
        Assert.Contains(new TileStarved(Tailor, new("linen"), [new("flax")]), game.Run());
    }

    /// <summary>Of the wood 25 of 30 are used in a week, of the water 2 of 10.</summary>
    private static TestGame Yard(int auto)
    {
        TestGame game = With(WorkYard, auto * 2, new Key<UpgradeKind>("work-yard/water"));
        game.Works(Laborer, 3);
        for (int step = 0; step < auto; step++) game.Must(new BuyAuto(WorkYard));
        game.UsedLastWeek(("wood", 25), ("water", 2));
        game.Hold(("wood", 30), ("water", 10));
        return game;
    }
}
