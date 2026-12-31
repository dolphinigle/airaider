using Misfits.Core;
using Misfits.Testing;
using Xunit;
using static Misfits.Stock.Tests.StockGame;

namespace Misfits.Stock.Tests;

public sealed class SpoilingTests
{
    [Theory]
    [InlineData("vegetables", 100, 3, 2)]
    [InlineData("vegetables", 28, 0, 0)]
    [InlineData("vegetables", 29, 1, 0)]
    [InlineData("wood", 100, 0, 0)]
    [InlineData("wood", 174, 1, 0)]
    [InlineData("gold", 1000, 23, 15)]
    [InlineData("gold", -100, 0, 0)]
    [InlineData("prestige", 1000, 0, 0)]
    public void OnlyWholeUnitsSpoil(string what, double held, double gone, double goneFromWarehouse)
    {
        foreach ((TestGame game, double expected) in new[] { (With((new(what), held)), gone), (With([new Warehouse(50)], (new(what), held)), goneFromWarehouse) })
        {
            Assert.Equal(Much(expected), game.Now.WillSpoil(new(what)));
            Seq<Fact> told = game.Do(StockModule.GoodsSpoil);
            Assert.Equal(Much(held - expected), game.Now.Held(new(what)));
            if (expected == 0) Assert.Empty(told);
            else Assert.Equal([new Spoiled(Prices((new(what), expected)))], told);
        }
    }

    [Fact]
    public void NothingMakesGoodsSpoilFasterThanInTheOpen() => Assert.Equal(new(3450), With([new Warehouse(-50)]).Now.SpoilRate(Vegetables));

    [Fact]
    public void TheRateIsShownAsItIsNow() => Assert.Equal((new Share(2300), new Share(1533)), (With([new Warehouse(50)]).Now.SpoilRate(Vegetables), With([new Warehouse(50)]).Now.SpoilRate(Gold)));

    [Fact]
    public void WhatIsPromisedDoesNotSpoil()
    {
        TestGame game = With((Vegetables, 100));
        game.Do(change => change.Promise(Prices((Vegetables, 40)), Why));
        game.Do(StockModule.GoodsSpoil);
        Assert.Equal(Much(58), game.Now.Held(Vegetables));
    }

    /// <summary>Stands for any building that keeps goods better. Whom it names doesn't matter: there is one stock.</summary>
    private sealed class Warehouse(long percent) : Module
    {
        private static readonly Line Name = Line.Of("test/warehouse");

        public override void Add(Registry to) =>
            to.Gives((reading, stat) => reading.Give(stat, [new BonusRow("Keeping") { Share = Share.Percent(percent) }], Name, new Somewhere(), Cast.Nobody, Share.All));

        private sealed record Somewhere : Whom;
    }
}
