using Misfits.Core;

namespace Misfits.Stock;

/// <summary>What the fort has: gold, Prestige and goods. What each is for, the systems above know.</summary>
public sealed class StockModule : Module
{
    /// <summary>What spoils is divided by it.</summary>
    public static readonly Stat<TheGame, Share> Keeping = Stat.OfGame<Share>("Keeping");
    /// <summary>After it the week's book is closed: whatever comes in later is the next week's.</summary>
    public static readonly Step GoodsSpoil = new("goods spoil", Spoiling.Spoil);

    public override void Add(Registry to)
    {
        to.Content<Good>("stock/goods");
        to.Numbers<StockNumbers>("stock/numbers");
        to.Holds(Holdings.KindOf);
        to.Part(StockState.Held.Table);
        to.Part(StockState.SetAside.Table);
        to.Part(StockState.ThisWeek.Table);
        to.Part(StockState.LastWeek.Table);
        to.Stat(Keeping);
        to.Fact<Spoiled>();
        to.Fact<RanOut>();
        to.Fact<FellInDebt>();
        to.Effect<Gain>((change, gain, _, why) =>
        {
            foreach (Price price in gain.What) change.Gain(price.What, price.HowMuch, why);
        });
        to.Effect<TakeUpTo>((change, take, _, why) =>
        {
            foreach (Price price in take.What) change.TakeUpTo(price.What, price.HowMuch, why);
        });
        to.Condition<RunsLow>((reading, asked, _) => reading.RunsLow(asked.Good));
        to.Condition<SomethingRunsLow>((reading, _, _) => reading.Defs<Good>().Any(good => reading.RunsLow(good.Key)));
        to.Condition<HasPile>((reading, asked, _) => reading.HasPile(asked.Good));
        to.Check<Price>(OfPrice);
    }

    /// <summary>Somebody would have to pay what nobody can have.</summary>
    private static IEnumerable<string> OfPrice(Reading reading, Price price)
    {
        if (price.HowMuch <= Amount.Zero) yield return $"{price.HowMuch} {price.What} is no price and no gift.";
        if (reading.KindOf(price.What) is null) yield return $"there can be no amount of {price.What}.";
    }
}
