using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Work;

namespace Misfits.Trade;

/// <summary>The Market: goods for gold.</summary>
public static class Stall
{
    /// <summary>The tier up to which it has goods. None: nobody sells any.</summary>
    public static int StallTier(this Reading reading) => reading.Able<SellsGoods>().Select(market => market.Building.Tier).DefaultIfEmpty().Max();

    public static bool IsStallShut(this Reading reading) => reading.SeasonOf(reading.Week()).Key == Numbers(reading).Shut && TimesInWinter(reading) is null;

    /// <summary>In so many weeks, when that is soon enough to say it. Nothing: it isn't, or it stays open.</summary>
    public static int? StallShutsIn(this Reading reading) =>
        reading.StallTier() > 0 && TimesInWinter(reading) is null && reading.Next(Numbers(reading).Shut, reading.Week()).In is > 0 and var weeks && weeks <= Numbers(reading).SaidAhead ? weeks : null;

    /// <summary>It is shut, and for so many weeks more, this one too. Nothing: it isn't.</summary>
    public static int? StallOpensIn(this Reading reading) => reading.IsStallShut() ? reading.SeasonOf(reading.Week()).Weeks - reading.WeekOfSeason(reading.Week()) + 1 : null;

    /// <summary>So many times as dear as in the rest of the year.</summary>
    public static int StallTimes(this Reading reading) => reading.SeasonOf(reading.Week()).Key == Numbers(reading).Shut ? TimesInWinter(reading) ?? 1 : 1;

    /// <summary>Whether it is among its goods, be it shut or not.</summary>
    public static bool IsStocked(this Reading reading, Key<Good> good) => reading.Def(good).Tier <= reading.StallTier() && IsKnown(reading, good);

    /// <summary>So many goods come with this tier alone: those the company knows by now.</summary>
    public static int GoodsAtStallTier(this Reading reading, int tier) => reading.Defs<Good>().Count(good => good.Tier == tier && IsKnown(reading, good.Key));

    /// <summary>Why it can't be bought now.</summary>
    public static Refusal? WhyNotSold(this Reading reading, Key<Good> good)
    {
        if (reading.StallTier() is var tier && tier == 0) return Refusal.Because("trade/no-market");
        if (reading.Def(good).Tier is var needed && needed > tier) return Refusal.Because("trade/market-tier", ("good", reading.NameOf(good)), ("tier", Amount.Of(needed)));
        if (reading.IsStallShut()) return Refusal.Because("trade/market-shut");
        return IsKnown(reading, good) ? null : Refusal.Because("trade/never-made", ("good", reading.NameOf(good)));
    }

    /// <summary>Whole gold. A part of one is rounded up, so that nothing is ever free.</summary>
    public static Amount StallPrice(this Reading reading, Key<Good> good, Amount howMuch)
    {
        Share markup = reading.The<TradeNumbers>().Markup[reading.Def(good).Tier - 1];
        Unrounded gold = Unrounded.Of(reading.WorthInGold(good)) * Unrounded.Of(howMuch) * markup * Unrounded.Of(reading.StallTimes());
        return howMuch == Rounding.DownToWhole(howMuch.Hundredths, 1) ? gold.ToWhole() : gold.UpToWhole();
    }

    public static Amount StallPrice(this Reading reading, Seq<Price> goods) => goods.Aggregate(Amount.Zero, (sum, one) => sum + reading.StallPrice(GoodOf(one), one.HowMuch));

    /// <summary>The goods this command lacks.</summary>
    public static Seq<Price> MissingFor(this Reading reading, Command command) =>
        reading.Lacks(reading.CostOf(command)).Where(lack => reading.GoodOf(lack.What) is not null).Select(lack => new Price(lack.What, lack.Needed - lack.Free)).ToSeq();

    /// <summary>What there is to buy before the Market shuts: whole ones, one good after the other until the gold is spent.</summary>
    public static Seq<Price> StoresFor(this Reading reading, Seq<Price> aWeek)
    {
        List<Price> basket = [];
        Amount gold = reading.Free(Holdings.Gold);
        foreach (Price one in aWeek.Where(one => reading.WhyNotSold(GoodOf(one)) is null))
        {
            Amount missing = one.HowMuch * Numbers(reading).StoresFor - reading.Free(one.What);
            long most = Math.Min(Rounding.Wholes(missing), AffordedBy(reading, GoodOf(one), gold));
            if (most <= 0) continue;
            basket.Add(one with { HowMuch = Amount.Of(most) });
            gold -= reading.StallPrice(GoodOf(one), Amount.Of(most));
        }
        return basket.ToSeq();
    }

    internal static void Add(Registry to)
    {
        to.Sells<BuyGoods>(WhyNotBuy, (reading, buy) => new() { Pays = [new(Holdings.Gold, reading.StallPrice(buy.Goods))] }, (_, _) => Line.Of("trade/bought"), (change, buy, _) =>
        {
            Amount gold = change.Now.StallPrice(buy.Goods);
            foreach (Price one in buy.Goods) change.Gain(one.What, one.HowMuch, Line.Of("trade/bought"));
            change.Tell(new GoodsBought(buy.Goods, gold));
        });
        to.Together<BuyMissing>((reading, buy) => [new BuyGoods(reading.MissingFor(buy.For)), buy.For]);
        to.Together<StockUp>((reading, buy) => [new BuyGoods(reading.StoresFor(buy.AWeek))]);
        to.Forbid<StockUp>((reading, _) => reading.StallShutsIn() is null ? Refusal.Because("trade/too-early-to-stock-up") : null);
    }

    /// <summary>A new week: what the player should know of the season.</summary>
    internal static void SayWhenShut(Change change)
    {
        if (change.Now.StallShutsIn() is { } weeks && weeks == Numbers(change.Now).SaidAhead) change.Tell(new MarketShutsSoon(weeks));
        bool wasShut = change.Now.SeasonOf(Math.Max(1, change.Now.Week() - 1)).Key == Numbers(change.Now).Shut && TimesInWinter(change.Now) is null;
        if (change.Now.StallTier() > 0 && wasShut && !change.Now.IsStallShut()) change.Tell(new MarketOpens());
    }

    private static Refusal? WhyNotBuy(Reading reading, BuyGoods buy)
    {
        if (buy.Goods.Count == 0) return Refusal.Because("trade/nothing-to-buy");
        if (buy.Goods.Any(one => one.HowMuch <= Amount.Zero) || buy.Goods.Any(one => reading.GoodOf(one.What) is null)) return Refusal.Because("trade/no-such-amount");
        return buy.Goods.Select(one => reading.WhyNotSold(GoodOf(one))).FirstOrDefault(no => no is not null);
    }

    private static bool IsKnown(Reading reading, Key<Good> good) => Numbers(reading).FromStart.Contains(good) || reading.FirstMadeIn(good) < reading.Week();

    private static Key<Good> GoodOf(Price price) => new(price.What.Name);

    /// <summary>Nothing: then it is shut.</summary>
    private static int? TimesInWinter(Reading reading) => reading.Able<SellsInWinter>() is [var stall, ..] ? stall.Ability.TimesPrice : null;

    private static StallNumbers Numbers(Reading reading) => reading.The<TradeNumbers>().Stall;

    /// <summary>The price is rounded, so each number is asked for its own: the most whose price isn't above the gold.</summary>
    private static long AffordedBy(Reading reading, Key<Good> good, Amount gold)
    {
        if (gold <= Amount.Zero) return 0;
        (long can, long cannot) = (0, gold.Hundredths / Math.Max(1, reading.WorthInGold(good).Hundredths) + 2);
        while (cannot - can > 1)
        {
            long many = (can + cannot) / 2;
            if (reading.StallPrice(good, Amount.Of(many)) <= gold) can = many;
            else cannot = many;
        }
        return can;
    }
}
