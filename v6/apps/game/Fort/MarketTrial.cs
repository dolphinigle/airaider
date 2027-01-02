using Misfits.Core;
using Misfits.Game.Fort.Page.Stall;
using Misfits.Game.Kit;
using Misfits.Stock;
using Misfits.Trade;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Fort;

/// <summary>The Market for the gallery: "fort-market", "-short" with many goods in trouble, "-few" with some, "-all" the other part, "-basket" with everything added, "-off" with the two dearest tiers left out, "-closing", "-closed", "-winter" in those weeks.</summary>
internal static class MarketTrial
{
    public static MarketPage Of(KitTools kit, Reading game, string view, Action<Goes> goes)
    {
        Forecast coming = game.Forecast();
        MarketPage page = new(kit, new(() => game, _ => false, (_, _, _) => { }, _ => { }, _ => { }), view.Contains("off") ? [3, 4] : [], _ => { }, () => { }, goes, () => { });
        page.Ready += () =>
        {
            page.Show(game.FortPageView(coming), coming);
            MarketView now = WithEveryGood(game, game.MarketView(coming)!, coming);
            if (view.Contains("short") || view.Contains("few")) now = Troubled(game, now, view.Contains("few") ? 20 : 9);
            if (view.Contains("closing")) now = now with { ShutsIn = 2, StocksUp = new(4, [new(Holdings.Of(new("water")), Amount.Of(36))], Amount.Of(1_240), IsTooDear: false) };
            if (view.Contains("closed")) now = now with { OpensIn = 2 };
            if (view.Contains("winter")) now = now with { TimesPrice = 2, Shelves = now.Shelves.Select(shelf => shelf with { Times = shelf.Times * 2, PriceOfOne = shelf.PriceOfOne + shelf.PriceOfOne }).ToSeq() };
            page.Show(now);
            page.Open(isAll: view.Contains("all"));
            if (view.Contains("basket")) page.AddAll();
        };
        return page;
    }

    /// <summary>As if the company had made them all, up to the Market's tier.</summary>
    private static MarketView WithEveryGood(Reading game, MarketView view, Forecast coming) => view with
    {
        Shelves = game.GoodsPage(coming).Makers.SelectMany(maker => maker.Goods).Where(card => card.Tier <= view.Tier).GroupBy(card => card.Tier).OrderBy(goods => goods.Key)
            .Select(goods => new ShelfView(goods.Key, game.The<TradeNumbers>().Markup[goods.Key - 1], game.StallPrice(goods.First().Good.Good, Amount.Of(1)), goods.Select(card => new WareView(card.Good, card.Tier, 0, 0, game.StallPrice(card.Good.Good, Amount.Of(1)))).ToSeq(), [])).ToSeq(),
    };

    /// <summary>Of every so many goods one is out, one short and one gone in two weeks.</summary>
    private static MarketView Troubled(Reading game, MarketView view, int every)
    {
        int next = 0;
        return view with { Shelves = view.Shelves.Select(Looks).ToSeq() };

        ShelfView Looks(ShelfView shelf)
        {
            Seq<WareView> wares = shelf.Wares.Select(ware => (next++ % every) switch
            {
                0 => Ware(ware, stock: 0, needed: 12, lacks: 12),
                1 => Ware(ware, stock: 3, needed: 20, lacks: 17),
                2 => Ware(ware, stock: 25, needed: 12, lacks: 0),
                _ => ware,
            }).ToSeq();
            return shelf with { Wares = wares, Short = wares.Where(ware => ware.Good.IsOut || ware.Good.IsShort || ware.Good.RunsLow).OrderBy(ware => ware.Good.IsOut ? 0 : ware.Good.IsShort ? 1 : 2).ToSeq() };
        }

        WareView Ware(WareView ware, int stock, int needed, int lacks) => ware with
        {
            Good = ware.Good with { Stock = Amount.Of(stock), Needed = Amount.Of(needed), Made = Amount.Zero, Missing = Amount.Of(lacks), Change = Amount.Of(-Math.Min(stock, needed)), RunsLow = lacks == 0 },
            Lacks = lacks,
            AWeek = needed,
            Gold = game.StallPrice(ware.Good.Good, Amount.Of(lacks > 0 ? lacks : needed)),
        };
    }
}
