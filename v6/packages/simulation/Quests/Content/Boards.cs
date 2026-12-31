using Misfits.Core;
using Misfits.Fight;

namespace Misfits.Quests;

/// <summary>How many hard quests the player wants on next week's board. Easy ones fill the rest.</summary>
/// <param name="Order">From the easiest, 1. Of those that are open the last one counts, until the player chooses.</param>
/// <param name="OpenedBy">Quests of this difficulty must be offered.</param>
/// <param name="Cards">The harder ones, for one week.</param>
[Words("name")]
public sealed record Mix(Key<Mix> Key, int Order, Key<Difficulty> OpenedBy, Seq<Key<Difficulty>> Cards) : IRow<Mix>
{
    /// <summary>The one that stands for weeks is there too.</summary>
    public bool HasStanding { get; init; }
}

/// <summary>Which quests something lies on.</summary>
public enum LiesOn { All, Land, Country, Enemy }

/// <summary>What can lie on the quests for some weeks: a Blood Moon, a bounty on an enemy.</summary>
/// <param name="FoeHp">So much more.</param>
/// <param name="StartHp">So much more of the squad's, when they set out; below nothing, less.</param>
/// <param name="Reward">So much more of all there is to win.</param>
/// <param name="Gold">So much more of the gold that is brought home.</param>
[Words("name", "about")]
public sealed record QuestCondition(Key<QuestCondition> Key, LiesOn On, [property: FromBalance] Share FoeHp, [property: FromBalance] Share StartHp, [property: FromBalance] Share Reward, [property: FromBalance] Share Gold) : IRow<QuestCondition>
{
    /// <summary>There is always a card it lies on.</summary>
    public bool HasSureCard { get; init; }
    /// <summary>Then the sky is so, and it is this hour. They are only seen.</summary>
    public Key<Weather>? Weather { get; init; }
    public int? Hour { get; init; }
    /// <summary>The faction of that country thanks for it besides.</summary>
    public bool PaysFavour { get; init; }
}
