using Misfits.Core;
using Misfits.Relics;
using Misfits.Units;

namespace Misfits.Trade;

public sealed record GoodsBought(Seq<Price> Goods, Amount Gold) : Fact;

/// <summary>It shuts in so many weeks.</summary>
public sealed record MarketShutsSoon(int Weeks) : Fact;

public sealed record MarketOpens : Fact;

public sealed record SideQuestCame(Id<SideQuest> SideQuest) : Fact;

/// <summary>Nobody did it, and nobody waits for it any more.</summary>
public sealed record SideQuestLapsed(SideQuest SideQuest) : Fact;

public sealed record SideQuestTurnedDown(SideQuest SideQuest) : Fact;

/// <param name="Gold">All that was paid in gold, but for what lies in the loot.</param>
public sealed record SideQuestDone(SideQuest SideQuest, Amount Gold) : Fact
{
    /// <summary>The one that was handed over. It is ours no more.</summary>
    public Relic? Relic { get; init; }
}

public sealed record CaptiveSold(Id<Unit> Captive, Amount Gold) : Fact;
