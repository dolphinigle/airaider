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

    private static EndOfWeekView Now(TestGame game) => game.Now.EndOfWeek(game.Now.Forecast());
}
