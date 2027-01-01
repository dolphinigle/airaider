using Misfits.Core;

namespace Misfits.Stock;

/// <summary>What there can be an amount of: gold, Prestige and every good. The modules above add more.</summary>
public static class Holdings
{
    public static readonly Holding Gold = new("gold"), Prestige = new("prestige");

    public static Holding Of(Key<Good> good) => new(good.Name);

    public static Good? GoodOf(this Reading reading, Holding what) => reading.Find(new Key<Good>(what.Name));

    internal static HoldingKind? KindOf(Reading reading, Holding what) =>
        what == Gold ? new(Line.Of("stock/gold"), Amount.Of(1))
        : what == Prestige ? new(Line.Of("stock/prestige"), null)
        : reading.GoodOf(what) is { } good ? new(reading.NameOf(good.Key), reading.WorthInGold(good.Key)) : null;
}
