using Misfits.Core;
using Misfits.Testing;
using Xunit;
using static Misfits.Stock.Tests.StockGame;

namespace Misfits.Stock.Tests;

public sealed class BookTests
{
    private static readonly Key<Good> OfBread = new("bread");

    [Fact]
    public void TheReasonsAddUpToTheChange()
    {
        TestGame game = With((Vegetables, 200), (Bread, 40), (Gold, 1000));
        game.Do(change =>
        {
            change.Make(Holdings.Of(OfBread), Much(12.34), Why);
            change.Use(OfBread, Much(20.01), Much(20.01), Why);
            Id<SetAside> kept = change.Promise(Prices((Bread, 10)), Why), back = change.Promise(Prices((Bread, 5)), Why);
            change.TakeBack(back);
            change.Pay(Pays((Gold, 120)), Why);
        });
        game.Do(StockModule.GoodsSpoil);
        foreach ((Holding what, double before) in new[] { (Vegetables, 200.0), (Bread, 40), (Gold, 1000) })
            Assert.Equal(game.Now.Held(what), game.Now.LastWeek(what).Entries.Aggregate(Much(before), (sum, entry) => sum + entry.Amount));
    }

    [Fact]
    public void TheSameReasonIsOneLineOfTheBook()
    {
        TestGame game = With();
        Line other = Line.Of("test/other");
        game.Do(change =>
        {
            change.Make(Holdings.Of(OfBread), Much(2), Why);
            change.Make(Holdings.Of(OfBread), Much(1), other);
            change.Make(Holdings.Of(OfBread), Much(3), Why);
            change.Use(OfBread, Much(1), Much(1), Why);
        });
        Assert.Equal([new(Much(5), Why), new(Much(1), other), new(Much(-1), Why)], game.Now.ThisWeek(Bread).Entries);
    }

    [Fact]
    public void ADemandThatIsNotMetIsRemembered()
    {
        TestGame game = With((Bread, 5));
        Assert.Equal([new RanOut(OfBread)], game.Do(change => change.Use(OfBread, Much(5), Much(8), Why)));
        game.Do(change => change.Use(OfBread, Amount.Zero, Much(2), Why));
        BookPage page = game.Now.ThisWeek(Bread);
        Assert.Equal((Much(5), Much(10)), (page.Used, page.Wanted));
    }

    [Fact]
    public void AGiftIsNoMakingAndASaleIsNoUse()
    {
        TestGame game = With();
        game.Do(change =>
        {
            change.Gain(Bread, Much(5), Why);
            change.Take(Bread, Much(5), Why);
        });
        Assert.Equal((Amount.Zero, Amount.Zero), (game.Now.ThisWeek(Bread).Made, game.Now.ThisWeek(Bread).Used));
    }

    [Fact]
    public void TheBookGoesBackOneWeekAndNoFurther()
    {
        TestGame game = With((Bread, 5));
        game.Do(change => change.Use(OfBread, Much(1), Much(1), Why));
        game.Do(StockModule.GoodsSpoil);
        Assert.Equal(Much(1), game.Now.LastWeek(Bread).Used);
        Assert.Equal(BookPage.Blank, game.Now.ThisWeek(Bread));
        game.Do(StockModule.GoodsSpoil);
        Assert.Equal(BookPage.Blank, game.Now.LastWeek(Bread));
    }

    [Theory]
    [InlineData(20, 0, 10, true)] // gone in two weeks
    [InlineData(20.01, 0, 10, false)]
    [InlineData(6, 7, 10, true)] // three more are used than made
    [InlineData(6.01, 7, 10, false)]
    [InlineData(1, 10, 10, false)]
    public void AGoodRunsLowAtLastWeeksPace(double held, double made, double used, bool isLow)
    {
        Reading after = AfterAWeekOf(held, made, used).Now;
        Assert.Equal((isLow, isLow), (after.Holds([new RunsLow(OfBread)], Cast.Nobody), after.Holds([new SomethingRunsLow()], Cast.Nobody)));
    }

    [Theory]
    [InlineData(200, 0, 10, true)]
    [InlineData(199.99, 0, 10, false)]
    [InlineData(40, 2, 0, true)] // nobody uses it, two a week are made
    [InlineData(500, 0, 0, false)]
    public void APileIsEnoughForTwentyWeeks(double held, double made, double used, bool isPile) =>
        Assert.Equal(isPile, AfterAWeekOf(held, made, used).Now.Holds([new HasPile(OfBread)], Cast.Nobody));

    [Fact]
    public void AllOfItIsSaved()
    {
        TestGame game = With((Bread, 40), (Prestige, 10), (Gold, 7));
        game.Do(change =>
        {
            change.Use(OfBread, Much(3), Much(4), Why);
            change.Pay(Holds(4), Why);
        });
        Reading before = game.Now;
        game.SaveAndLoad();
        Assert.NotSame(before, game.Now);
        Assert.Equal((before.Held(Bread), before.InUse(Prestige), before.ThisWeek(Bread)), (game.Now.Held(Bread), game.Now.InUse(Prestige), game.Now.ThisWeek(Bread)));
    }

    [Fact]
    public void AGoodIsWorthGold() => Assert.Equal(Much(1.90), With().Now.WorthInGold(OfBread));

    private static TestGame AfterAWeekOf(double held, double made, double used)
    {
        TestGame game = With((Bread, 1000));
        game.Do(change =>
        {
            change.Make(Holdings.Of(OfBread), Much(made), Why);
            change.Use(OfBread, Much(used), Much(used), Why);
        });
        game.Do(StockModule.GoodsSpoil);
        game.Do(change => change.SetHeld(Bread, Much(held)));
        return game;
    }
}
