using Misfits.Core;
using Misfits.Factions;
using Misfits.Finds;
using Misfits.Relics;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Trade;

/// <summary>Something for which people come to the Contracts Office.</summary>
public abstract record Asked;

public sealed record AsksGoods(Key<Good> Good, Amount HowMuch) : Asked;

/// <summary>A merc for a week.</summary>
/// <param name="Effective">They pay as if the work were done in a building of so much Effectiveness.</param>
public sealed record AsksLoan(Key<Skill> Skill, int Level, Share Effective) : Asked;

/// <summary>A captive who obeys, for good.</summary>
/// <param name="Pays">Of their price.</param>
public sealed record AsksCaptive(Key<Skill> Skill, Star Star, int Level, Share Pays) : Asked
{
    /// <summary>Said of A, the captive: their people, their gender, a trait, a background.</summary>
    public Condition? Besides { get; init; }
}

/// <summary>Any relic of such a kind, for good.</summary>
public sealed record AsksRelic(Key<RelicTag> Tag) : Asked;

/// <param name="Week">In which it came.</param>
/// <param name="LastWeek">In which it can be done.</param>
/// <param name="Telling">Which of all who could ask it is, a number without an end: the texts know how many there are.</param>
public sealed record SideQuest(Id<SideQuest> Id, Board Board, Asked Asks, int Week, int LastWeek, int Telling)
{
    /// <summary>Besides what the merc, the captive or the relic themselves are paid for.</summary>
    public Amount Gold { get; init; }
    public Seq<Loot> Loot { get; init; } = [];
    /// <summary>A faction asks.</summary>
    public Deal? Deal { get; init; }

    /// <summary>The goods that lie ready for it.</summary>
    public Id<SetAside>? Goods { get; init; }
    /// <summary>The merc who works there this week; or the captive who goes as soon as they obey.</summary>
    public Id<Unit>? Who { get; init; }
    public Id<Relic>? Relic { get; init; }

    public bool IsPromised => Goods is not null || Who is not null || Relic is not null;
}

/// <summary>Who goes to the Captive Market at the end of the week.</summary>
internal sealed record ForSale(Seq<Id<Unit>> Captives);

internal static class TradeState
{
    public static readonly TablePen<Id<SideQuest>, SideQuest> SideQuests = new("side-quests", 1);
    public static readonly Pen<ForSale> ForSale = new("captives-for-sale", 1, new([]));
}
