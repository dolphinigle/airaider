using Misfits.Core;

namespace Misfits.Factions;

/// <summary>What a war or a pact makes them ask of us.</summary>
public enum FactionWork { Quest, Goods, Relic, Loan, Captive }

/// <summary>War, Trade alliance: what can be between two factions.</summary>
/// <param name="Brings">One of these each time.</param>
/// <param name="PaysThem">Of what a deal pays in favour, this much with whom it was made.</param>
/// <param name="PaysOther">And this much with the other side.</param>
[Words("name")]
public sealed record RelationKind(Key<RelationKind> Key, Seq<FactionWork> Brings, Share PaysThem, Share PaysOther) : IRow<RelationKind>
{
    /// <summary>One of them comes out on top. And they ask for help whatever they think of us.</summary>
    public bool IsConflict { get; init; }
    public bool IsWar => IsConflict && Brings.Contains(FactionWork.Quest);
}
