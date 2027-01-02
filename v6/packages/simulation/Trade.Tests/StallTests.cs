using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.Trade.Tests.Dealings;

namespace Misfits.Trade.Tests;

/// <summary>The Market: Trade.md rules 1 to 6.</summary>
public sealed class StallTests
{
    private const int LastOfAutumn = 12, FirstOfWinter = 13;
    private static readonly Key<Good> Grain = new("grain"), Bread = new("bread");
    private readonly TestGame _game = Company.With(Market, 1);

    private static BuyGoods Basket(params (Key<Good> Good, double HowMuch)[] goods) => new(goods.Select(one => new Price(Holdings.Of(one.Good), Company.Much(one.HowMuch))).ToSeq());

    private void Gold(double gold) => _game.Hold(("gold", gold));

    [Fact]
    public void ItSellsNoHigherTierThanItsOwn()
    {
        Good higher = _game.Now.Defs<Good>().First(good => good.Tier == 2);
        Assert.Equal("trade/market-tier", _game.Refused(Basket((higher.Key, 1))));
        Assert.Equal("trade/no-market", Company.New().Refused(Basket((Wood, 1))));
    }

    [Fact]
    public void AGoodIsSoldFromTheWeekAfterWeFirstMadeIt()
    {
        TestGame game = Company.With(Company.Farm, 1, new Key<UpgradeKind>("farm/grain"));
        game.Do(change => change.Build(Market));
        game.Hold(("gold", 100));
        Assert.Equal("trade/never-made", game.Refused(Basket((Grain, 1))));
        game.Must(new GiveJob(game.JoinsPlain(Standing.Merc, "nature", 5), Company.Farmer));
        game.Must(new Paint(Company.Farm, 0, new("farm/grain")));
        foreach (Step building in game.Now.Run()) game.Do(building);
        Assert.Equal("trade/never-made", game.Refused(Basket((Grain, 1))));
        game.NextWeek();
        Assert.Null(game.Refused(Basket((Grain, 1))));
    }

    [Theory]
    [InlineData(1, 3, 11)]      // 3 x 1.9 x 2 = 11.4
    [InlineData(2, 10, 57)]     // 10 x 1.9 x 3
    [InlineData(1, 1.4, 6)]     // 5.32: a part of one is rounded up
    [InlineData(1, 0.01, 1)]
    public void ThePriceIsTheWorthTimesTheMarkupOfTheTier(int tier, double howMuch, double gold) =>
        Assert.Equal(Company.Much(gold), _game.Now.StallPrice(_game.Now.Defs<Good>().First(good => good.Tier == tier).Key, Company.Much(howMuch)));

    [Fact]
    public void ABasketIsBoughtWholeOrNotAtAll()
    {
        Gold(30);
        // 5 x 3.8 each.
        Assert.Equal("stock/short-of", _game.Refused(Basket((Wood, 5), (Stone, 5))));
        Assert.Equal("trade/nothing-to-buy", _game.Refused(Basket()));
        Assert.Equal("trade/no-such-amount", _game.Refused(Basket((Wood, 0))));
        Assert.Equal("trade/no-such-amount", _game.Refused(new BuyGoods([new(Holdings.Gold, Amount.Of(5))])));
        GoodsBought bought = _game.Must(Basket((Wood, 4), (Stone, 3))).OfType<GoodsBought>().Single();
        // 15.2 and 11.4.
        Assert.Equal((Amount.Of(26), Amount.Of(4), Amount.Of(4), Amount.Of(3)), (bought.Gold, _game.Held("gold"), _game.Held("wood"), _game.Held("stone")));
    }

    [Fact]
    public void ItIsShutInWinterUnlessItHasAWinterStall()
    {
        _game.Do(change => change.StartAt(FirstOfWinter));
        Gold(1_000);
        Assert.Equal("trade/market-shut", _game.Refused(Basket((Wood, 1))));

        TestGame stall = Company.With(Market, 4, new Key<UpgradeKind>("market/winter-stall"));
        stall.Do(change => change.StartAt(FirstOfWinter));
        stall.Hold(("gold", 1_000));
        Assert.Null(stall.Refused(Basket((Wood, 1))));
        Assert.Equal(Amount.Of(114), stall.Now.StallPrice(stall.Now.Defs<Good>().First(good => good.Tier == 2).Key, Amount.Of(10)));
        Assert.Null(stall.Now.StallShutsIn());
    }

    [Theory]
    [InlineData(9, null)]
    [InlineData(10, 3)]
    [InlineData(12, 1)]
    [InlineData(13, null)]
    public void ItSaysWhenItShuts(int week, int? weeks)
    {
        _game.Do(change => change.StartAt(week));
        Assert.Equal(weeks, _game.Now.StallShutsIn());
    }

    [Theory]
    [InlineData(12, null)]
    [InlineData(13, 4)]
    [InlineData(16, 1)]
    [InlineData(1, null)]
    public void ItSaysWhenItOpensAgain(int week, int? weeks)
    {
        _game.Do(change => change.StartAt(week));
        Assert.Equal(weeks, _game.Now.StallOpensIn());
    }

    [Fact]
    public void ThePlayerHearsOfBothOnce()
    {
        _game.Do(change => change.StartAt(9));
        List<string> heard = [];
        for (int week = 10; week <= 18; week++)
        {
            _game.NextWeek();
            heard.AddRange(_game.Do(TradeModule.SideQuestsCome).Where(fact => fact is MarketShutsSoon or MarketOpens).Select(fact => $"{week}: {fact.GetType().Name}"));
        }
        Assert.Equal(["10: MarketShutsSoon", "17: MarketOpens"], heard);
    }

    [Fact]
    public void WhatIsMissingIsBoughtTogetherWithTheThing()
    {
        Build farm = new(Company.Farm, _game.Now.PlacesFor(Company.Farm)[0]);
        // It takes 14 gold and 3.68 wood: 14 gold more at the Market.
        Gold(27);
        _game.Hold(("wood", 0));
        Assert.Equal("stock/short-of", _game.Refused(new BuyMissing(farm)));
        Gold(30);
        _game.Must(new BuyMissing(farm));
        Assert.NotNull(_game.Now.Standing(Company.Farm));
        Assert.Equal((Amount.Of(2), Amount.Zero), (_game.Held("gold"), _game.Held("wood")));
    }

    [Fact]
    public void NothingIsMissingOrTheMarketHasntGotIt()
    {
        Build farm = new(Company.Farm, _game.Now.PlacesFor(Company.Farm)[0]);
        _game.Hold(("gold", 100), ("wood", 10));
        Assert.Equal("trade/nothing-to-buy", _game.Refused(new BuyMissing(farm)));
        // The second tier takes clay, and we never made any.
        Assert.Equal("trade/never-made", _game.Refused(new BuyMissing(new RaiseTier(new("work-yard")))));
    }

    /// <summary>Two water are 8 gold and three are 11, for prices are rounded: all 11 are spent.</summary>
    [Fact]
    public void StockingUpLeavesNoGoldThatWouldBuyOneMore()
    {
        for (int gold = 1; gold <= 60; gold++)
        {
            _game.Hold(("water", 0), ("gold", gold));
            Amount buys = _game.Now.AsFarAsTheGoldGoes([], [new(Holdings.Of(Water), Amount.Of(40))]).SingleOrDefault()?.HowMuch ?? Amount.Zero;
            Assert.True(_game.Now.StallPrice(Water, buys) <= Amount.Of(gold));
            Assert.True(_game.Now.StallPrice(Water, buys + Amount.Of(1)) > Amount.Of(gold), $"{gold} gold buy more than {buys} water.");
        }
    }

    [Fact]
    public void WhatABasketHoldsStaysAndCountsAsItIsFilledForWinter()
    {
        Seq<Price> lacks = [new(Holdings.Of(Water), Amount.Of(36)), new(Holdings.Of(Wood), Amount.Of(10))];
        Gold(1_000);
        Assert.Equal([new(Holdings.Of(Wood), Amount.Of(12)), new(Holdings.Of(Water), Amount.Of(36))], _game.Now.AsFarAsTheGoldGoes([new(Holdings.Of(Wood), Amount.Of(12)), new(Holdings.Of(Water), Amount.Of(3))], lacks));
        // 36 water for 136.8, and 3 wood for 11.4 of the 13 left.
        Gold(150);
        Assert.Equal([new(Holdings.Of(Water), Amount.Of(36)), new(Holdings.Of(Wood), Amount.Of(3))], _game.Now.AsFarAsTheGoldGoes([], lacks));
    }

    /// <summary>A farm makes until the winter, a workshop in it, too; and both are counted (D-1103 point 4799).</summary>
    [Fact]
    public void WhatTheWinterLacksIsWithoutWhatTheFortMakesUntilThen()
    {
        WinterUse water = new(Water, Amount.Of(10), UntilThen: Amount.Of(2)), wood = new(Wood, Company.Much(2.5), UntilThen: Amount.Of(-1)), bread = new(Bread, Amount.Of(10), Amount.Zero);
        _game.Hold(("water", 4.5), ("wood", 0));
        _game.Do(change => change.StartAt(LastOfAutumn));
        // 40 less 4.5 that are there and the 2 of this week; 10 and the one this week takes. Bread isn't sold.
        Assert.Equal([new(Holdings.Of(Water), Amount.Of(34)), new(Holdings.Of(Wood), Amount.Of(11))], _game.Now.LacksWhileShut([water, bread, wood]));
        _game.Do(change => change.StartAt(LastOfAutumn - 2));
        Assert.Equal([new(Holdings.Of(Water), Amount.Of(30)), new(Holdings.Of(Wood), Amount.Of(13))], _game.Now.LacksWhileShut([water, bread, wood]));
        _game.Do(change => change.StartAt(LastOfAutumn - 4));
        Assert.Empty(_game.Now.LacksWhileShut([water, bread, wood]));
    }
}
