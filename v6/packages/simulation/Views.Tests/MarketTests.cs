using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Trade;
using Misfits.Week;
using Xunit;

namespace Misfits.Views.Tests;

/// <summary>The Market's page, and the basket on it.</summary>
public sealed class MarketTests
{
    private const int LastOfAutumn = 12, FirstOfWinter = 13;
    private static readonly Key<BuildingKind> Market = new("market");
    private static readonly Key<Good> Wood = new("wood"), Stone = new("stone"), Water = new("water"), Hides = new("hides");
    private readonly TestGame _game = Company.With(Market, 1);

    [Fact]
    public void WithoutAMarketThereIsNoPage() => Assert.Null(Company.New().Now.MarketView(coming: null));

    [Fact]
    public void ItShowsWhatItSellsAndSaysNothingOfTheRest()
    {
        MarketView view = View();
        ShelfView shelf = Assert.Single(view.Shelves);
        Assert.Equal((1, 1, false, null, null), (view.Tier, shelf.Tier, view.IsShut, view.ShutsIn, view.StocksUp));
        Assert.Equal(new[] { Hides, Stone, new("vegetables"), Water, Wood }.Order(), shelf.Wares.Select(ware => ware.Good.Good).Order());
    }

    [Fact]
    public void WhatPressesMostStandsFirst()
    {
        _game.Hold(("wood", 1), ("stone", 0), ("water", 5), ("hides", 50));
        // Two of them are enough for the week: one lasts two weeks more, the other for long.
        MarketView view = View(Week(Wood, wants: 4), Week(Stone, wants: 2.5), Week(Water, wants: 2), Week(Hides, wants: 2));
        Assert.Equal([Stone, Wood, Water], view.Shelves[0].Short.Select(ware => ware.Good.Good));
        Assert.Equal(3, view.Short);
        WareView stone = view.Shelves[0].Short[0], water = view.Shelves[0].Short[2], hides = Ware(view, Hides);
        Assert.Equal((3, 3, 3), (stone.Lacks, stone.AWeek, stone.Adds));
        Assert.Equal((0, 2, 2), (water.Lacks, water.AWeek, water.Adds));
        Assert.Equal(_game.Now.StallPrice(Stone, Amount.Of(3)), stone.Gold);
        Assert.Equal((0, 2), (hides.Lacks, hides.AWeek));
        Assert.Equal(1, Ware(view, new("vegetables")).Adds);
    }

    /// <summary>What the week makes, it uses as well (D-1103 point 4823).</summary>
    [Theory]
    [InlineData(0, 12, 12, 0, 0, false)]
    [InlineData(3, 20, 17, 0, 3, false)]
    [InlineData(0, 20, 15, 5, 5, true)]
    [InlineData(0, 20, 0, 20, 20, true)]
    public void OnlyWhatTheWeekDoesntMakeIsShort(double stock, double wants, double makes, int lacks, int fromStock, bool isMissing)
    {
        _game.Hold(("wood", stock));
        WareView wood = Ware(View(Week(Wood, wants, makes)), Wood);
        Assert.Equal((lacks, fromStock, isMissing), (wood.Lacks, wood.AWeek, wood.Good.IsOut || wood.Good.IsShort));
        Assert.Equal(isMissing && makes == 0, wood.Good.IsOut);
    }

    [Fact]
    public void BeforeWinterItOffersStoresForIt()
    {
        _game.Do(change => change.StartAt(LastOfAutumn));
        _game.Hold(("gold", 1_000), ("water", 4), ("wood", 0));
        MarketView view = View(Week(Water, wants: 10), Week(Wood, wants: 1));
        Assert.Equal((1, 4), (view.ShutsIn, view.StocksUp!.Weeks));
        // This week takes its part, too; what presses most stands first.
        Assert.Equal([new(Holdings.Of(Wood), Amount.Of(5)), new(Holdings.Of(Water), Amount.Of(46))], view.StocksUp.Lacks);
        Assert.False(view.StocksUp.IsTooDear);
        // Nothing is bought before the basket is.
        Basket basket = _game.Now.StockedUp(Basket.Empty.With(Stone, 2), view.StocksUp);
        Assert.Equal((2, 5, 46), (basket.Of(Stone), basket.Of(Wood), basket.Of(Water)));
        Assert.Equal(Amount.Of(1_000), _game.Held("gold"));
        _game.Must(basket.Buys);
        Assert.Empty(View(Week(Water, wants: 10), Week(Wood, wants: 1)).StocksUp!.Lacks);

        _game.Hold(("gold", 10), ("water", 0));
        Assert.True(View(Week(Water, wants: 10)).StocksUp!.IsTooDear);
    }

    [Fact]
    public void ShutItStillShowsItsGoodsAndSaysWhenItOpens()
    {
        _game.Do(change => change.StartAt(FirstOfWinter + 1));
        MarketView view = View();
        Assert.Equal((true, 3, null), (view.IsShut, view.OpensIn, view.ShutsIn));
        Assert.NotEmpty(view.Shelves[0].Wares);

        TestGame stall = Company.With(Market, 4, new Key<UpgradeKind>("market/winter-stall"));
        Share before = stall.Now.MarketView(coming: null)!.Shelves[0].Times;
        stall.Do(change => change.StartAt(FirstOfWinter));
        MarketView open = stall.Now.MarketView(coming: null)!;
        Assert.Equal((false, 2, before * 2), (open.IsShut, open.TimesPrice, open.Shelves[0].Times));
    }

    [Fact]
    public void TheBasketHoldsWholeOnesInTheOrderTheyWerePicked()
    {
        Basket basket = Basket.Empty.With(Wood, 3).With(Stone, 2).With(Wood, 5);
        Assert.Equal((5, 2, 0), (basket.Of(Wood), basket.Of(Stone), basket.Of(Water)));
        Assert.Equal([new(Holdings.Of(Wood), Amount.Of(5)), new(Holdings.Of(Stone), Amount.Of(2))], basket.Goods);
        Assert.Equal(Basket.Empty.With(Stone, 2), basket.With(Wood, 0));
        Assert.Equal(basket, basket.With(Water, -1));
    }

    [Fact]
    public void WhatIsLackingIsAddedAndNothingGoes()
    {
        _game.Hold(("wood", 1), ("stone", 0), ("gold", 1_000));
        MarketView view = View(Week(Wood, wants: 4), Week(Stone, wants: 2));
        Basket basket = Basket.Empty.With(Wood, 7).With(Stone, 1).WithLacking(view.Shelves[0].Short);
        Assert.Equal((7, 2), (basket.Of(Wood), basket.Of(Stone)));
        _game.Must(basket.Buys);
        Assert.Equal((Amount.Of(8), Amount.Of(2)), (_game.Held("wood"), _game.Held("stone")));
    }

    [Fact]
    public void ItsNextTierSaysHowManyGoodsTheCompanyKnowsItBrings()
    {
        Assert.All(_game.Now.UpgradesView(Market).Tiers, tier => Assert.Null(tier.Brings));
        _game.HasMade("coal", "meal");
        _game.NextWeek();
        Seq<TierView> tiers = _game.Now.UpgradesView(Market).Tiers;
        Assert.Equal([2], tiers.Where(tier => tier.Brings is not null).Select(tier => tier.Tier));
        int known = _game.Now.Defs<Good>().Count(good => _game.Now.IsStocked(good.Key));
        _game.Hold([.. _game.Now.Defs<Good>().Select(good => (good.Key.Name, 1000.0))]);
        _game.Must(new RaiseTier(Market));
        Assert.Equal(Line.Of("fort-page/inside/more-goods", ("goods", Amount.Of(_game.Now.Defs<Good>().Count(good => _game.Now.IsStocked(good.Key)) - known))), tiers[1].Brings);
    }

    private MarketView View(params Outlook[] stock) => _game.Now.MarketView(new Forecast([], stock.ToSeq()))!;

    private Outlook Week(Key<Good> good, double wants, double makes = 0)
    {
        (Amount made, Amount wanted) = (Company.Much(makes), Company.Much(wants));
        Amount held = _game.Held(good.Name) + made, used = held < wanted ? held : wanted;
        return new(Holdings.Of(good), held - used, new(made, used, wanted, []));
    }

    private static WareView Ware(MarketView view, Key<Good> good) => view.Shelves.SelectMany(shelf => shelf.Wares).Single(ware => ware.Good.Good == good);
}
