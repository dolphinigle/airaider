using Misfits.Core;

namespace Misfits.Stock;

/// <summary>Goods go bad and gold is worth less. Always whole units, so a small stock never spoils.</summary>
public static class Spoiling
{
    private static readonly Line Why = Line.Of("stock/spoiled"), WhyGold = Line.Of("stock/worth-less");

    /// <summary>How much of it goes in a week, for showing.</summary>
    public static Share SpoilRate(this Reading reading, Holding what) => new(Rounding.Divide((Int128)Rate(reading, what).Parts * Share.Whole, Keeping(reading).Parts));

    /// <summary>What would go with today's stock.</summary>
    public static Amount WillSpoil(this Reading reading, Holding what) => reading.Held(what) is var held && held <= Amount.Zero
        ? Amount.Zero
        : Rounding.DownToWhole((Int128)held.Hundredths * Rate(reading, what).Parts, Keeping(reading).Parts);

    internal static void Spoil(Change change)
    {
        List<Price> lost = [];
        foreach (Holding what in change.Now.Of(StockState.Held.Table).Keys)
        {
            Amount gone = change.Now.WillSpoil(what);
            if (gone == Amount.Zero) continue;
            Accounts.Move(change, what, -gone, what == Holdings.Gold ? WhyGold : Why);
            lost.Add(new(what, gone));
        }
        if (lost.Count > 0) change.Tell(new Spoiled(lost.ToSeq()));
        change.All(StockState.LastWeek, change.Now.Of(StockState.ThisWeek.Table));
        change.All(StockState.ThisWeek, StockState.NoPages);
    }

    // Nothing can make goods spoil faster than they do in the open.
    private static Share Keeping(Reading reading) => reading.Raise(StockModule.Keeping, Share.All).Total is var keeping && keeping > Share.All ? keeping : Share.All;

    private static Share Rate(Reading reading, Holding what)
    {
        StockNumbers numbers = reading.The<StockNumbers>();
        if (what == Holdings.Gold) return numbers.GoldShrinks;
        return reading.GoodOf(what) is { } good ? good.Spoils ? numbers.PerishablesShrink : numbers.GoodsShrink : Share.None;
    }
}
