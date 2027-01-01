using Misfits.Core;

namespace Misfits.Stock;

/// <summary>What is missing for a price.</summary>
public sealed record Shortage(Holding What, Amount Needed, Amount Free);

/// <summary>What the fort has, what of it is free, and what became of it.</summary>
public static class Amounts
{
    // Asked for every good, a hundred rows each time.
    private static readonly Derived<Holding, Amount> InUseNow = new("in use", (reading, what) =>
    {
        Amount sum = Amount.Zero;
        foreach ((_, SetAside row) in reading.Of(StockState.SetAside.Table))
        {
            if (row.Kind != SetAsideKind.InUse) continue;
            foreach (Price price in row.What)
                if (price.What == what) sum += price.HowMuch;
        }
        return sum;
    });

    /// <summary>All of which there is something, or was last week.</summary>
    public static Seq<Holding> Everything(this Reading reading) => reading.Of(StockState.Held.Table).Keys.Union(reading.Of(StockState.LastWeek.Table).Keys).Order().ToSeq();

    public static Amount Held(this Reading reading, Holding what) => reading.Row(StockState.Held.Table, what)?.Amount ?? Amount.Zero;

    /// <summary>Of what is held. It may be more than that: Prestige is counted anew each week.</summary>
    public static Amount InUse(this Reading reading, Holding what) => reading.Get(InUseNow, what);

    public static Amount Free(this Reading reading, Holding what) => reading.Held(what) - reading.InUse(what);

    /// <summary>How much of what is in use is really there, at most all of it.</summary>
    public static Share HeldShare(this Reading reading, Holding what) =>
        reading.InUse(what) is var used && used <= reading.Held(what) ? Share.All : new(Rounding.Divide((Int128)Math.Max(0, reading.Held(what).Hundredths) * Share.Whole, used.Hundredths));

    /// <summary>All that is missing for this price. Nothing: it can be paid. What costs nothing of something is never short of it.</summary>
    public static Seq<Shortage> Lacks(this Reading reading, Cost cost) => cost.Pays.Concat(cost.Holds)
        .Where(price => price.HowMuch > Amount.Zero && price.HowMuch > reading.Free(price.What))
        .Select(price => new Shortage(price.What, price.HowMuch, reading.Free(price.What)))
        .ToSeq();

    public static Refusal? CantPay(this Reading reading, Cost cost) => reading.Lacks(cost) is { Count: > 0 } lacks
        ? Refusal.Because("stock/short-of", ("what", lacks.Select(one => reading.NameOf(one.What)).Aggregate((first, next) => Line.Of("stock/and-also", ("first", first), ("next", next)))))
        : null;

    public static BookPage ThisWeek(this Reading reading, Holding what) => reading.Row(StockState.ThisWeek.Table, what) ?? BookPage.Blank;

    public static BookPage LastWeek(this Reading reading, Holding what) => reading.Row(StockState.LastWeek.Table, what) ?? BookPage.Blank;

    public static SetAside? SetAside(this Reading reading, Id<SetAside> id) => reading.Row(StockState.SetAside.Table, id);

    public static Amount WorthInGold(this Reading reading, Key<Good> good) => reading.The<StockNumbers>().GoldForWork * reading.Def(good).Worth;

    /// <summary>At the pace of last week it is soon gone.</summary>
    internal static bool RunsLow(this Reading reading, Key<Good> good)
    {
        (Amount held, BookPage last) = (reading.Held(Holdings.Of(good)), reading.LastWeek(Holdings.Of(good)));
        return held > Amount.Zero && held <= (last.Used - last.Made) * reading.The<StockNumbers>().LowWeeks;
    }

    /// <summary>Far more than is used; of what nobody uses, far more than is made.</summary>
    internal static bool HasPile(this Reading reading, Key<Good> good)
    {
        BookPage last = reading.LastWeek(Holdings.Of(good));
        Amount pace = last.Used > Amount.Zero ? last.Used : last.Made;
        return pace > Amount.Zero && reading.Held(Holdings.Of(good)) >= pace * reading.The<StockNumbers>().PileWeeks;
    }
}
