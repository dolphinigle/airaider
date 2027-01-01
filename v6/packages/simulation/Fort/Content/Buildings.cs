using Misfits.Core;
using Misfits.Units;

namespace Misfits.Fort;

/// <summary>Where the player looks for it.</summary>
public enum BuildingGroup { Prestige, Gatherers, Workshops, Morale, Captives, Quests }

/// <summary>Where it may stand. The gate has its place from the start and keeps it.</summary>
public enum Stands { Anywhere, OnGround, BelowGround, OnGroundOrBelow, InTheMiddle }

/// <summary>What a building or an upgrade makes possible. Each system adds those it knows, so no rule asks for a building by its name.</summary>
public abstract record Ability
{
    /// <summary>Any merc or thrall may be at work here without having a job, as who teaches.</summary>
    public virtual bool HasWorkForAnybody => false;
}

/// <summary>Beds or cells in every room of it.</summary>
public sealed record Houses(Standing Whom, int Each) : Ability;

/// <summary>What somebody does here.</summary>
/// <param name="Name">Its own among the jobs of the building: its word in the texts, and what a bought seat names.</param>
public sealed record Job(string Name)
{
    /// <summary>None: whoever has it only lies here.</summary>
    public Key<Skill>? Skill { get; init; }
    /// <summary>Also who hasn't the skill at all.</summary>
    public bool AlsoUnskilled { get; init; }
    public bool OnlyMercs { get; init; }
    /// <summary>From the day the building stands; more are bought.</summary>
    public int Seats { get; init; } = 1;

    public bool IsWork => Skill is not null;
}

/// <summary>What comes with one tier and stays.</summary>
public sealed record FromTier(int Tier, Seq<BonusRow> Bonuses);

/// <param name="Order">The buildings of a week work in this order, and stand so in every list.</param>
/// <param name="Build">What it costs to build.</param>
/// <param name="Raise">What the second tier costs, the third, and so on: as many tiers as stand here it can reach.</param>
public sealed record BuildingKind(Key<BuildingKind> Key, int Order, BuildingGroup Group, [property: FromBalance] Cost Build, [property: FromBalance] Seq<Cost> Raise) : IRow<BuildingKind>, IWorded
{
    /// <summary>Six are named and drawn. What the last two do is still to come.</summary>
    public const int NamedTiers = 6, PlayedTiers = 4;

    public Stands Stands { get; init; }
    /// <summary>All of these must stand first; of a list in the list, any one.</summary>
    public Seq<Seq<Key<BuildingKind>>> Needs { get; init; } = [];
    /// <summary>Every new company has it.</summary>
    public bool FromStart { get; init; }
    public Seq<Ability> Can { get; init; } = [];
    public Seq<Job> Jobs { get; init; } = [];
    /// <summary>Once for every tier above the first.</summary>
    public Seq<BonusRow> EachTier { get; init; } = [];
    public Seq<FromTier> FromTiers { get; init; } = [];
    public bool HasGoldLevels { get; init; }
    /// <summary>What is made here is painted on tiles, and more of them can be bought.</summary>
    public bool HasTiles { get; init; }

    public int HighestTier => Raise.Count + 1;
    /// <summary>What makes goods keeps Prestige in use as it grows. Nothing else does.</summary>
    public bool HoldsPrestige => Group is BuildingGroup.Gatherers or BuildingGroup.Workshops;

    public IEnumerable<string> Words =>
    [
        "about",
        .. Enumerable.Range(1, NamedTiers).Select(NameOf),
        .. Jobs.Select(job => NameOf(job)),
        .. HasGoldLevels ? ["gold-level"] : Array.Empty<string>(),
    ];

    public static string NameOf(int tier) => $"tier-{tier}";
    public static string NameOf(Job job) => $"job/{job.Name}";
}
