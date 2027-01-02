using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Trade;
using Misfits.Week;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>The Market's page (concept-art.md): what it sells, a shelf for each tier. Of what it doesn't sell yet it says nothing (point 1299).</summary>
/// <param name="ShutsIn">In so many weeks, once that is soon.</param>
/// <param name="OpensIn">It is shut, and for so many weeks more.</param>
/// <param name="TimesPrice">So many times as dear as usual: in winter, when it stays open all the same.</param>
/// <param name="StocksUp">What is missing to last while it is shut. None: it doesn't shut soon, or nobody knows yet.</param>
public sealed record MarketView(int Tier, int? ShutsIn, int? OpensIn, int TimesPrice, Seq<ShelfView> Shelves, Amount Gold, StocksUpView? StocksUp)
{
    public bool IsShut => OpensIn is not null;
    public int Short => Shelves.Sum(shelf => shelf.Short.Count);
}

/// <param name="Times">What its goods cost, of their worth, this week.</param>
/// <param name="PriceOfOne">What a single one of them costs at least.</param>
/// <param name="Wares">In the order of the Goods page.</param>
/// <param name="Short">Those that are out, short or run low, in this order.</param>
public sealed record ShelfView(int Tier, Share Times, Amount PriceOfOne, Seq<WareView> Wares, Seq<WareView> Short);

/// <param name="Lacks">Whole ones that this week lacks, with all that the fort makes of it.</param>
/// <param name="AWeek">Whole ones for one week more. 0: nothing uses it, or the fort makes enough.</param>
/// <param name="Gold">What <paramref name="Lacks"/> cost or, where nothing is lacking, one week's.</param>
public sealed record WareView(GoodView Good, int Tier, int Lacks, int AWeek, Amount Gold)
{
    /// <summary>So many go into the basket with a press: what is lacking, else a week's use, else a single one.</summary>
    public int Adds => Lacks > 0 ? Lacks : Math.Max(1, AWeek);
}

/// <param name="Weeks">It is enough for so many.</param>
/// <param name="Lacks">What runs out first stands first. Empty: there is enough of everything.</param>
/// <param name="Gold">What the gold there is buys of it costs so much.</param>
/// <param name="IsTooDear">The gold isn't enough for all of it.</param>
public sealed record StocksUpView(int Weeks, Seq<Price> Lacks, Amount Gold, bool IsTooDear);

/// <summary>What the player has picked and not paid yet: whole ones.</summary>
public sealed record Basket(Seq<Price> Goods)
{
    public static readonly Basket Empty = new([]);

    public int Of(Key<Good> good) => (int)(Goods.FirstOrDefault(one => one.What == Holdings.Of(good))?.HowMuch.Hundredths / Amount.Of(1).Hundredths ?? 0);

    /// <summary>So many of it and no more. Where it lay, it stays; 0 or less takes it out.</summary>
    public Basket With(Key<Good> good, int many)
    {
        Price? now = Goods.FirstOrDefault(one => one.What == Holdings.Of(good));
        if (many <= 0) return now is null ? this : new(Goods.Where(one => one != now).ToSeq());
        Price then = new(Holdings.Of(good), Amount.Of(many));
        return new(now is null ? [.. Goods, then] : Goods.Select(one => one == now ? then : one).ToSeq());
    }

    /// <summary>What this week lacks of these goods, too; of what was picked nothing goes.</summary>
    public Basket WithLacking(IEnumerable<WareView> wares) => wares.Where(ware => ware.Lacks > Of(ware.Good.Good)).Aggregate(this, (basket, ware) => basket.With(ware.Good.Good, ware.Lacks));

    public BuyGoods Buys => new(Goods);
}

public static class MarketShown
{
    /// <summary>None: there is no Market.</summary>
    /// <param name="coming">None: it is still being worked out; what the week needs isn't there yet.</param>
    public static MarketView? MarketView(this Reading reading, Forecast? coming)
    {
        if (reading.StallTier() is var tier && tier == 0) return null;
        TradeNumbers numbers = reading.The<TradeNumbers>();
        int times = reading.StallTimes();
        ShelfView[] shelves =
        [
            .. reading.GoodsPage(coming).Makers.SelectMany(maker => maker.Goods).Where(card => reading.IsStocked(card.Good.Good)).GroupBy(card => card.Tier).OrderBy(goods => goods.Key).Select(goods =>
            {
                Seq<WareView> wares = goods.Select(card => Ware(reading, card.Good, card.Tier)).ToSeq();
                return new ShelfView(goods.Key, numbers.Markup[goods.Key - 1] * times, wares.Min(ware => reading.StallPrice(ware.Good.Good, Amount.Of(1))), wares,
                    wares.Where(ware => ware.Good.IsOut || ware.Good.IsShort || ware.Good.RunsLow).OrderBy(ware => ware.Good.IsOut ? 0 : ware.Good.IsShort ? 1 : 2).ToSeq());
            }),
        ];
        return new(tier, reading.StallShutsIn(), reading.StallOpensIn(), times, shelves.ToSeq(), reading.Held(Holdings.Gold), StocksUp(reading, coming));
    }

    private static WareView Ware(Reading reading, GoodView good, int tier)
    {
        WareView ware = new(good, tier, Rounding.Wholes(good.Missing), Rounding.Wholes(good.FromStock), Amount.Zero);
        return ware with { Gold = reading.StallPrice(good.Good, Amount.Of(ware.Adds)) };
    }

    private static StocksUpView? StocksUp(Reading reading, Forecast? coming)
    {
        if (coming is null || reading.StallShutsIn() is null) return null;
        Seq<Price> lacks = reading.LacksWhileShut(UsesInWinter(reading, coming)), bought = reading.AsFarAsTheGoldGoes([], lacks);
        return new(reading.The<TradeNumbers>().Stall.StoresFor, lacks, reading.StallPrice(bought), !bought.Equals(lacks));
    }

    /// <summary>What is missing for the weeks in which the Market is shut goes into the basket, as far as the gold reaches (D-1103 point 4799).</summary>
    public static Basket StockedUp(this Reading reading, Basket basket, StocksUpView stores) => new(reading.AsFarAsTheGoldGoes(basket.Goods, stores.Lacks));

    /// <summary>What a week takes from the stock now, and once the season stops what it stops. What lasts the shortest comes first.</summary>
    private static IEnumerable<WinterUse> UsesInWinter(Reading reading, Forecast coming)
    {
        Key<Season> winter = reading.The<TradeNumbers>().Stall.Shut;
        ILookup<Holding, Amount> stops = reading.Buildings().SelectMany(building => reading.PlanOf(building.Kind)?.Tiles ?? [])
            .Where(tile => tile.Recipe is { } recipe && reading.Def(recipe).NotIn.Contains(winter)).ToLookup(tile => reading.Def(tile.Recipe!.Value).Makes, tile => tile.Makes);
        return
            from one in coming.Stock
            let good = reading.GoodOf(one.What)
            where good is not null
            let makes = one.Page.Made - one.Page.Wanted
            let uses = stops[one.What].Aggregate(Amount.Zero - makes, (sum, made) => sum + made)
            where uses > Amount.Zero
            orderby Unrounded.Of(reading.Held(one.What)) / Unrounded.Of(uses), one.What
            select new WinterUse(good.Key, uses, makes);
    }
}
