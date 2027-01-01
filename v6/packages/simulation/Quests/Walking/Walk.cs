using Misfits.Core;
using Misfits.Finds;
using Misfits.Items;
using Misfits.Units;

namespace Misfits.Quests;

/// <summary>One of the squad on the way.</summary>
/// <param name="Wounds">Those they had as they left.</param>
public sealed record Walker(Id<Unit> Unit, Key<BattleItem>? Item, Amount Hp, Seq<Injury> Wounds)
{
    /// <summary>What works once a quest has worked.</summary>
    public bool IsItemSpent { get; init; }
}

public enum WalkEnd
{
    Won,
    /// <summary>A check could end the quest, and did.</summary>
    ShutOut,
    WipedOut,
    /// <summary>A fight took so long that they turned back.</summary>
    Stalled,
}

/// <summary>Which skill somebody used on the way, in a fight or at a check. They learn by it.</summary>
public sealed record SkillUsed(Id<Unit> Unit, Key<Skill> Skill);

/// <summary>How a check went.</summary>
/// <param name="Room">Its number, from 0.</param>
/// <param name="HpAfter">Of the squad, in their order: a hazard can hurt or heal them all.</param>
public sealed record Tried(int Room, Id<Unit> By, Key<Skill> Skill, Share Chance, bool IsPassed, Seq<Amount> HpAfter)
{
    /// <summary>What they could do as they tried: whoever was hurt on the way is worse at it than they were at home.</summary>
    public Amount Level { get; init; }
}

/// <summary>A squad on its quest, and once it is home, how it went. It is kept until the next board is dealt.</summary>
/// <param name="Rooms">So many they have been in.</param>
/// <param name="Strength">What they do of their usual damage in the next fight. A check can change it.</param>
/// <param name="Gold">What they have found of it, and what is theirs whatever happens now.</param>
public sealed record Walk(Quest Quest, Seq<Walker> Squad, int Rooms, Share Strength, Amount Gold, Seq<Loot> Loot)
{
    public Seq<SkillUsed> Used { get; init; } = [];
    public Seq<Tried> Checks { get; init; } = [];
    public Seq<FightSummary> Fights { get; init; } = [];
    /// <summary>None: they are still on the way.</summary>
    public WalkEnd? End { get; init; }

    public bool IsWon => End == WalkEnd.Won;
    /// <summary>Who dealt the most damage and gave the most HP, both together; of two alike, who struck down more. None: one alone, or nobody did anything.</summary>
    public Id<Unit>? MostValuable => Squad.Count < 2 ? null : Fights.SelectMany(fight => fight.Squad).GroupBy(one => one.Unit)
        .Select(one => (Unit: one.Key, Did: one.Aggregate(Amount.Zero, (sum, fight) => sum + fight.Dealt + fight.Healed), Struck: one.Sum(fight => fight.Struck.Count)))
        .Where(one => one.Did > Amount.Zero).OrderByDescending(one => one.Did).ThenByDescending(one => one.Struck).Select(one => (Id<Unit>?)one.Unit).FirstOrDefault();

    public bool Has(Id<Unit> unit) => Squad.Any(walker => walker.Unit == unit);
}

/// <summary>The last quest somebody went on. None: nobody went this week.</summary>
internal sealed record LastWalk(Walk? Walk);
