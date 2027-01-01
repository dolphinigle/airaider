using Misfits.Core;
using Misfits.Needs;
using Misfits.Stock;
using Misfits.Work;

namespace Misfits.Events;

/// <summary>What an event does to gold and goods. Nothing is taken that isn't there.</summary>
internal static class ToGoods
{
    private static readonly Derived<Key<Need>, Seq<Key<Good>>> MeetNeed = new("goods that meet a need", (reading, need) => reading.Defs<NeedItem>().Where(item => item.Need == need).Select(item => item.Good).Distinct().Order().ToSeq());

    public static Deed Move(Doing doing, MovesGold gold)
    {
        Amount amount = (doing.Worth<MovesGold>(one => one.Way == gold.Way) * Unrounded.Of(doing.Now.The<StockNumbers>().GoldForWork)).ToWhole();
        if (gold.Way == Way.Down) return new(gold, Line.Of("events/gold-less", ("amount", Take(doing, Holdings.Gold, amount))));
        doing.Change.Gain(Holdings.Gold, amount, Doing.Why(doing.Now));
        return new(gold, Line.Of("events/gold-more", ("amount", amount)));
    }

    public static Deed Move(Doing doing, MovesGood good)
    {
        Amount amount = AmountOf(doing.Now, good.Good, doing.Worth<MovesGood>(one => one.Way == good.Way));
        if (good.Way == Way.Down) return new(good, Line.Of("events/good-less", ("good", doing.Now.NameOf(good.Good)), ("amount", Take(doing, Holdings.Of(good.Good), amount))));
        doing.Change.Gain(Holdings.Of(good.Good), amount, Doing.Why(doing.Now));
        return new(good, Line.Of("events/good-more", ("good", doing.Now.NameOf(good.Good)), ("amount", amount)));
    }

    public static IEnumerable<Deed> Ruin(Doing doing, RuinsGoodsOfNeed what) => Ruin(doing, what, doing.Now.Get(MeetNeed, what.Need));

    public static IEnumerable<Deed> Ruin(Doing doing, RuinsGoodsOfBuilding what) =>
        Ruin(doing, what, doing.Now.Defs<Recipe>().Where(recipe => recipe.Building == what.Building).Select(recipe => doing.Now.GoodOf(recipe.Makes)?.Key).OfType<Key<Good>>().Distinct().Order());

    /// <summary>In whole ones, and at least one.</summary>
    public static Amount AmountOf(Reading reading, Key<Good> good, Unrounded worth) => (worth / reading.Def(good).Worth).ToWhole() is var amount && amount < Amount.Of(1) ? Amount.Of(1) : amount;

    private static IEnumerable<Deed> Ruin(Doing doing, Outcome what, IEnumerable<Key<Good>> goods)
    {
        Share part = doing.Size.Ruins ?? throw new InvalidOperationException($"{doing.Row.Key} ruins goods, and no event of its stars does.");
        foreach (Key<Good> good in goods.Where(good => doing.Now.Held(Holdings.Of(good)) > Amount.Zero))
            yield return new(what, Line.Of("events/good-less", ("good", doing.Now.NameOf(good)), ("amount", Take(doing, Holdings.Of(good), doing.Now.Held(Holdings.Of(good)) * part))));
    }

    private static Amount Take(Doing doing, Holding what, Amount amount) => doing.Change.TakeUpTo(what, amount, Doing.Why(doing.Now));
}
