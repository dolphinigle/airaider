using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Week;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

/// <summary>The Goods page and a good's popup.</summary>
public sealed class GoodsTests
{
    [Fact]
    public void ThePageHasEveryGoodOnceUnderItsMaker()
    {
        TestGame game = New(Kitchen);
        GoodsPageView page = game.Now.GoodsPage(coming: null);
        Assert.Equal(game.Now.Defs<Good>().Select(good => good.Key).Order(), page.Makers.SelectMany(maker => maker.Goods).Select(card => card.Good.Good).Order());
        Assert.True(page.Makers.Single(maker => maker.Building == Kitchen).Stands);
        GoodCardView steel = Card(page, "steel");
        Assert.True(steel.IsLocked);
        Assert.Contains(UseKind.Made, steel.UsedFor);
    }

    [Fact]
    public void WhatThereIsIsNotLocked()
    {
        TestGame game = New();
        game.Hold(("steel", 3));
        Assert.False(Card(game.Now.GoodsPage(coming: null), "steel").IsLocked);
    }

    [Fact]
    public void TheWeekAddsUpToTheChange()
    {
        TestGame game = New(Farm, Kitchen);
        game.Hold([("gold", 1_000_000), ("prestige", 10_000), .. game.Now.Defs<Good>().Select(good => (good.Key.Name, 10_000d))]);
        game.Must(new GiveJob(game.Joins(Standing.Merc, "nature"), Farmer));
        game.Must(new RaiseTier(Farm)); // what it cost has gone from the stock already
        Forecast coming = game.Now.Forecast();
        foreach (Key<Good> good in game.Now.Defs<Good>().Select(good => good.Key))
        {
            GoodPopupView popup = game.Now.GoodPopup(good, coming);
            Assert.Equal(popup.Card.Good.Change, popup.Week.Aggregate(Amount.Zero, (sum, line) => sum + line.HowMuch));
        }
        Assert.Contains(game.Now.GoodPopup(new("vegetables"), coming).Week, line => line.Where == Farm && line.HowMuch > Amount.Zero);
    }

    [Fact]
    public void EveryUseIsThereAlsoWhatIsToCome()
    {
        TestGame game = New(Farm);
        GoodPopupView wood = game.Now.GoodPopup(new("wood"), coming: null);
        Assert.Contains(wood.Uses, use => use is { Kind: UseKind.Morale, State: UseState.NotYet, Stands: false });
        Assert.Contains(wood.Uses, use => use is { Kind: UseKind.Terror, Points: not null });
        Assert.Contains(wood.Uses, use => use is { Kind: UseKind.Toggle, Helps: not null });
        Assert.Contains(wood.Uses, use => use.Into == new Key<Good>("planks"));
        Assert.NotEmpty(wood.BuildsTiers);
        Assert.Contains(game.Now.GoodPopup(new("rope"), coming: null).Uses, use => use.Kind == UseKind.Quest);
    }

    [Fact]
    public void TheChainGoesBackToTheRawGoods()
    {
        TestGame game = New();
        foreach (Key<Good> good in game.Now.Defs<Good>().Select(good => good.Key))
        {
            ChainView chain = game.Now.GoodPopup(good, coming: null).Chain;
            Assert.All(chain.From.Concat(chain.Into), link => Assert.True(Has(link.From) && Has(link.To)));
            Key<Good>[] raw = [.. chain.From.Select(link => link.From).Except(chain.From.Select(link => link.To))];
            Assert.All(raw, one => Assert.Empty(game.Now.GoodPopup(one, coming: null).Ways));

            bool Has(Key<Good> one) => chain.Cards.Any(card => card.Good.Good == one);
        }
    }

    private static GoodCardView Card(GoodsPageView page, string good) => page.Makers.SelectMany(maker => maker.Goods).Single(card => card.Good.Good.Name == good);
}
