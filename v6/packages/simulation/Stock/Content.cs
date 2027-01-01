using Misfits.Core;

namespace Misfits.Stock;

/// <param name="Worth">Of the work somebody of level 1 does in a week.</param>
/// <param name="About">All it stands for: whoever writes or draws it reads this.</param>
[Words("name", "flavor")]
public sealed record Good(Key<Good> Key, int Tier, string About, [property: FromBalance] Share Worth) : IRow<Good>
{
    public bool IsFood { get; init; }
    public bool Spoils { get; init; }
    /// <summary>It is used until it breaks, never eaten or drunk.</summary>
    public bool WearsOut { get; init; }
}

/// <param name="GoldShrinks">How much of it is gone each week; of goods, and of those that spoil.</param>
/// <param name="GoldForWork">What a week's work of somebody of level 1 is worth.</param>
/// <param name="LowWeeks">A good that would be gone in so many weeks runs low.</param>
/// <param name="PileWeeks">Enough for so many weeks is a pile.</param>
public sealed record StockNumbers(Key<StockNumbers> Key, Share GoldShrinks, Share GoodsShrink, Share PerishablesShrink, Amount GoldForWork, int LowWeeks, int PileWeeks) : IRow<StockNumbers>;

public sealed record Gain(Seq<Price> What) : Effect;

/// <summary>What there is of it, at most this much.</summary>
public sealed record TakeUpTo(Seq<Price> What) : Effect;

public sealed record RunsLow(Key<Good> Good) : Condition;

public sealed record SomethingRunsLow : Condition;

public sealed record HasPile(Key<Good> Good) : Condition;
