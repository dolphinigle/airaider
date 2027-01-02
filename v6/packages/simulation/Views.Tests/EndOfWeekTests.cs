using Misfits.Calendar;
using Misfits.Core;
using Misfits.Stock;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Week;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

public sealed class EndOfWeekTests
{
    [Fact]
    public void WhoHasNoJobIsNamedUntilTheyHaveOne()
    {
        TestGame game = New(Farm);
        Id<Unit> idle = game.Joins(Standing.Merc, "nature");
        EndOfWeekView view = Now(game);
        Assert.Contains(view.Big.OfType<BigTrouble.WithoutAJob>().Single().Who, who => who.Unit == idle);
        Assert.NotNull(view.Ends);
        Assert.Null(view.Quest);

        game.Must(new GiveJob(idle, Farmer));
        Assert.DoesNotContain(Now(game).Big.OfType<BigTrouble.WithoutAJob>().SelectMany(line => line.Who), who => who.Unit == idle);
    }

    [Fact]
    public void WhatIsShortIsWhatTheForecastLacksTheMostFirst()
    {
        TestGame game = New();
        for (int i = 0; i < 4; i++) game.Joins(Standing.Merc, "nature");
        Forecast coming = game.Now.Forecast();
        Amount[] lacks = [.. coming.Stock.Where(one => game.Now.GoodOf(one.What) is not null && one.Page.Wanted > one.Page.Used).Select(one => one.Page.Wanted - one.Page.Used).OrderDescending()];
        Assert.NotEmpty(lacks);
        Assert.Equal(lacks, game.Now.EndOfWeek(coming).Big.OfType<BigTrouble.GoodsRunOut>().Single().Goods.Select(one => one.Lack));
    }

    [Fact]
    public void BeforeThereIsAForecastNothingIsSaidOfGoods() => Assert.Empty(New().Now.EndOfWeek(null).Big.OfType<BigTrouble.GoodsRunOut>());

    [Fact]
    public void TheSeasonThatComesIsToldInTheWeekBefore()
    {
        TestGame game = New(Farm);
        for (int week = 0; week < 14; week++)
        {
            bool isLast = game.Now.SeasonOf(game.Now.Week() + 1).Key != game.Now.SeasonOf(game.Now.Week()).Key;
            SoonView? next = Now(game).Next;
            if (next is not SoonView.TheyStrike) Assert.Equal(isLast, next is SoonView.SeasonComes);
            // Only the winter does something to the fields: as it comes, and as it goes.
            if (next is SoonView.SeasonComes comes) Assert.Equal(comes.Season.Name switch { "winter" => false, "spring" => true, _ => null }, comes.Farm?.BearsMore);
            game.NextWeek();
        }
    }

    /// <summary>In time to fill the stores: too little is a trouble, and enough is only said (D-1103 point 4792).</summary>
    [Fact]
    public void WinterIsSaidThreeWeeksAheadWithTheFoodItTakes()
    {
        TestGame game = New(Farm);
        game.Joins(Standing.Merc, "nature");
        while (game.Now.HardSeasonAhead() is null) game.NextWeek();
        HardSeasonView ahead = game.Now.HardSeasonAhead()!;
        Assert.Equal((3, "winter"), (ahead.In, ahead.Season.Name));
        Key<Good> food = game.Now.Defs<Good>().First(good => good.IsFood).Key;
        game.Hold((food.Name, 0));
        Assert.Equal(ahead.Needs, Assert.Single(Now(game).Big.OfType<BigTrouble.TooLittleStored>()).Ahead.Needs);

        game.Hold((food.Name, (double)ahead.Needs.Hundredths / 100));
        Assert.Empty(Now(game).Big.OfType<BigTrouble.TooLittleStored>());
        Assert.True(Assert.Single(Now(game).Small.OfType<SmallTrouble.IsStored>()).Ahead.IsEnough);
        game.NextWeek();
        Assert.Equal(2, game.Now.HardSeasonAhead()!.In);
    }

    /// <summary>Tiles to buy wouldn't help: in winter nothing but flax and the like grows (D-1103 point 4803).</summary>
    [Fact]
    public void WhoWorksWhereNothingGrowsIsNamedAndNoTilesAreOffered()
    {
        TestGame game = New(Farm);
        Id<Unit> farmer = game.Joins(Standing.Merc, "nature");
        game.Must(new GiveJob(farmer, Farmer));
        Assert.Empty(Now(game).Big.OfType<BigTrouble.OutOfSeason>());

        game.Do(change => change.StartAt(13));
        EndOfWeekView view = Now(game);
        BigTrouble.OutOfSeason stopped = Assert.Single(view.Big.OfType<BigTrouble.OutOfSeason>());
        Assert.Equal((Farm, farmer), (stopped.Building, Assert.Single(stopped.Who).Unit));
        Assert.Empty(view.Big.OfType<BigTrouble.WorkIsWasted>());
    }

    /// <summary>It was the player's own choice, so it is no trouble; and it is there until they stay after all (D-1103 point 4787).</summary>
    [Fact]
    public void WhoeverLeavesAsAgreedIsNamedWithHowTheyGo()
    {
        TestGame game = New(Farm);
        Id<Unit> goes = game.Joins(Standing.Merc, "nature");
        Assert.Empty(Now(game).Goodbyes);
        game.Must(new Dismiss(goes));
        GoodbyeView goodbye = Assert.Single(Now(game).Goodbyes);
        Assert.Equal((goes, "end-week/going/dismissed"), (goodbye.Who.Unit, goodbye.How.Key));
        game.Must(new Stay(goes));
        Assert.Empty(Now(game).Goodbyes);
    }

    private static EndOfWeekView Now(TestGame game) => game.Now.EndOfWeek(game.Now.Forecast());
}
