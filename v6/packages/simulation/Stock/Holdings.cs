using Misfits.Core;

namespace Misfits.Stock;

/// <summary>What there can be an amount of: gold, Prestige and every good.</summary>
public static class Holdings
{
    public static readonly Holding Gold = new("gold"), Prestige = new("prestige");

    public static Holding Of(Key<Good> good) => new(good.Name);

    public static Good? GoodOf(this Reading reading, Holding what) => what == Gold || what == Prestige ? null : reading.Find(new Key<Good>(what.Name));

    public static Line NameOf(this Reading reading, Holding what) =>
        what == Gold ? Line.Of("stock/gold") : what == Prestige ? Line.Of("stock/prestige") : reading.NameOf(new Key<Good>(what.Name));
}
