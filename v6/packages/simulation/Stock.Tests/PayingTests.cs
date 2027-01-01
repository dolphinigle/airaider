using Misfits.Core;
using Misfits.Testing;
using Xunit;
using static Misfits.Stock.Tests.StockGame;

namespace Misfits.Stock.Tests;

public sealed class PayingTests
{
    private static readonly Cost Extension = Pays((Gold, 15), (Wood, 4.21));

    [Fact]
    public void APurchaseNeedsEveryPartOfItsPrice()
    {
        TestGame game = With((Gold, 15), (Wood, 4.20));
        Assert.Equal([new Shortage(Wood, Much(4.21), Much(4.20))], game.Now.Lacks(Extension));
        Assert.Equal(Refusal.Because("stock/short-of", ("what", Line.Of("stock/goods/wood/name"))), game.Now.CantPay(Extension));
        Assert.Throws<InvalidOperationException>(() => game.Do(change => change.Pay(Extension, Why)));
        Assert.Equal((Much(15), Much(4.20)), (game.Now.Held(Gold), game.Now.Held(Wood)));
    }

    [Fact]
    public void ItIsPaidToTheLastHundredth()
    {
        TestGame game = With((Gold, 15), (Wood, 4.21));
        game.Do(change => Assert.Null(change.Pay(Extension, Why)));
        Assert.Equal((Amount.Zero, Amount.Zero), (game.Now.Held(Gold), game.Now.Held(Wood)));
    }

    [Fact]
    public void AllThatIsMissingIsSaid()
    {
        Line what = Assert.IsType<Phrase>(With().Now.CantPay(Extension)!.Why.With[0].Said).Line;
        Assert.Equal(Line.Of("stock/and-also", ("first", Line.Of("stock/gold")), ("next", Line.Of("stock/goods/wood/name"))), what);
    }

    [Fact]
    public void WhatCostsNothingOfSomethingIsNeverShortOfIt()
    {
        TestGame game = With((Prestige, 5), (Gold, 2), (Wood, 2));
        game.Do(change =>
        {
            change.SetHeld(Prestige, Much(8));
            change.Pay(Holds(8), Why);
            change.SetHeld(Prestige, Much(5));
            change.Owe(Holdings.Gold, Much(32), Why);
        });
        Assert.Null(game.Now.CantPay(Pays((Gold, 0), (Wood, 2))));
        Assert.Equal([new Shortage(Prestige, Much(3), Much(-3))], game.Now.Lacks(Holds(3)));
    }

    [Fact]
    public void InDebtNothingThatCostsGoldCanBeBought()
    {
        TestGame game = With((Gold, 3));
        Assert.Equal([new FellInDebt()], game.Do(change => change.Owe(Holdings.Gold, Much(8), Why)));
        Assert.Equal([new Shortage(Gold, Much(10), Much(-5))], game.Now.Lacks(Pays((Gold, 10))));
        Assert.Empty(game.Do(change => change.Owe(Holdings.Gold, Much(1), Why)));
    }

    [Fact]
    public void OnlyWagesTakeGoldBelowNothing()
    {
        TestGame game = With((Gold, 20));
        game.Do(change => Assert.Equal(Much(20), change.TakeUpTo(Gold, Much(50), Why)));
        Assert.Equal(Amount.Zero, game.Now.Held(Gold));
        game.Do(change => change.Owe(Holdings.Gold, Much(5), Why));
        game.Do(change => Assert.Equal(Amount.Zero, change.TakeUpTo(Gold, Much(50), Why)));
        Assert.Throws<InvalidOperationException>(() => game.Do(change => change.Take(Gold, Much(1), Why)));
        Assert.Equal(Much(-5), game.Now.Held(Gold));
    }

    [Fact]
    public void GoldIsAlwaysWhole() => Assert.Throws<ArgumentOutOfRangeException>(() => With().Do(change => change.Gain(Gold, Much(1.5), Why)));

    [Fact]
    public void PrestigeIsNotSpentButHeld()
    {
        TestGame game = With((Prestige, 20));
        Id<SetAside>? toggle = null;
        game.Do(change => toggle = change.Pay(Holds(10), Why));
        Assert.Equal((Much(20), Much(10), Much(10)), (game.Now.Held(Prestige), game.Now.InUse(Prestige), game.Now.Free(Prestige)));
        game.Do(change => change.Release(toggle!.Value));
        Assert.Equal(Much(20), game.Now.Free(Prestige));
    }

    [Fact]
    public void PrestigeHeldCanFallBelowWhatIsInUse()
    {
        TestGame game = With((Prestige, 40));
        Assert.Equal(Share.All, game.Now.HeldShare(Prestige));
        game.Do(change => change.Pay(Holds(40), Why));
        Assert.Equal(Share.All, game.Now.HeldShare(Prestige));
        game.Do(change => change.SetHeld(Prestige, Much(30)));
        Assert.Equal((Much(-10), Share.Percent(75)), (game.Now.Free(Prestige), game.Now.HeldShare(Prestige)));
    }

    [Fact]
    public void WhatIsPromisedIsGoneAtOnceAndComesBackWhole()
    {
        TestGame game = With((Bread, 40));
        Id<SetAside> delivery = default;
        game.Do(change => delivery = change.Promise(Prices((Bread, 25)), Why));
        Assert.Equal((Much(15), Much(15)), (game.Now.Held(Bread), game.Now.Free(Bread)));
        Assert.Throws<InvalidOperationException>(() => game.Do(change => change.Release(delivery)));
        game.Do(change => change.TakeBack(delivery));
        Assert.Equal(Much(40), game.Now.Held(Bread));
        Assert.Null(game.Now.SetAside(delivery));
    }

    [Fact]
    public void WhatIsDeliveredIsWhatWasPromised()
    {
        TestGame game = With((Bread, 40));
        Id<SetAside> delivery = default;
        game.Do(change => delivery = change.Promise(Prices((Bread, 25)), Why));
        game.Do(change => Assert.Equal(Prices((Bread, 25)), change.Deliver(delivery)));
        Assert.Equal(Much(15), game.Now.Held(Bread));
        Assert.Throws<InvalidOperationException>(() => game.Do(change => change.Deliver(delivery)));
    }

    [Fact]
    public void AGiftOfContentIsGivenAndTaken()
    {
        TestGame game = With((Bread, 5));
        game.Do(change => change.Do([new Gain(Prices((Gold, 30), (Bread, 1.5))), new TakeUpTo(Prices((Wood, 3), (Gold, 10)))], Cast.Nobody, Why));
        Assert.Equal((Much(20), Much(6.5)), (game.Now.Held(Gold), game.Now.Held(Bread)));
    }
}
