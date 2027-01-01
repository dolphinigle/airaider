using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Needs;

/// <summary>The building where a need is met, from the day it stands.</summary>
public sealed record Serves(Key<Need> Need) : Ability;

/// <summary>Every merc gets something of their own, of the comforts of this tier.</summary>
public sealed record OwnComforts(int Tier) : Ability;

/// <param name="Whose">Mercs have needs of their own, thralls others.</param>
/// <param name="Missed">What it takes from Morale when somebody gets nothing at all of it.</param>
[Words("name", "flavor")]
public sealed record Need(Key<Need> Key, int Order, Standing Whose, [property: FromBalance] Amount Missed) : IRow<Need>
{
    public bool IsBasic { get; init; }
    /// <summary>Whoever goes without it for too long leaves, and is said to have left so. None: nobody leaves over it.</summary>
    public Departure? LeavesAs { get; init; }
    /// <summary>Before its building stands everybody gets its first goods, which then make nobody happier.</summary>
    public bool HasRations { get; init; }
    /// <summary>What meets it is an extra: of a good of which there is nothing, nobody expects any.</summary>
    public bool IsExtra { get; init; }
}

/// <summary>One thing that meets a need: a portion of a good.</summary>
public sealed record NeedItem(Key<NeedItem> Key, Key<Need> Need, int Tier, Key<Good> Good) : IRow<NeedItem>, IWorded
{
    /// <summary>What brings it, and names it. None: it is there with the building.</summary>
    public Key<UpgradeKind>? Upgrade { get; init; }

    public IEnumerable<string> Words => Upgrade is null ? ["name"] : [];
}

/// <summary>A good that somebody may get as their own comfort. Its key is the good's.</summary>
public sealed record Comfort(Key<Comfort> Key, int Tier) : IRow<Comfort>
{
    public Key<Good> Good => new(Key.Name);
}

/// <summary>Something that weighs on somebody or lifts them. Whoever gives it may say other points and weeks.</summary>
[Words("name", "flavor")]
public sealed record MoodKind(Key<MoodKind> Key) : IRow<MoodKind>
{
    /// <summary>In hundredths of what the next level of the merc or thrall needs.</summary>
    public int Points { get; init; }
    /// <summary>It fades over these; none: it stays until it is ended.</summary>
    public int Weeks { get; init; }
    /// <summary>In place of points: the same for everybody.</summary>
    public Amount? Always { get; init; }
}

/// <param name="Portion">What somebody uses up of each thing they get, as a share of a week's work.</param>
/// <param name="Points">What a whole portion gives them.</param>
/// <param name="ForLevel">The Morale or Terror that carries level 1, 2, and so on. The last carries every level.</param>
public sealed record SideNumbers(Share Portion, Amount Points, Seq<Amount> ForLevel);

/// <param name="PointsForWork">What the staff of a need's building gives for a week's work, shared among all who live here.</param>
/// <param name="ThrallCounts">So much of a merc when that is shared.</param>
/// <param name="ControlForWork">What a week's work of whoever keeps the thralls in line gives.</param>
/// <param name="Defiance">Of a thrall of level 1, 2, and so on.</param>
/// <param name="WageForWork">In gold, by the work somebody does at their level.</param>
/// <param name="TraitShare">A point of a trait is so much of what the next level needs.</param>
/// <param name="MoodShare">A point of a mood is so much of what their level needs.</param>
/// <param name="AvatarMood">The points of the player's own person.</param>
/// <param name="Fed">Who gets less than this of what they would eat or drink goes short.</param>
/// <param name="LeaveAfter">So many weeks in a row short.</param>
/// <param name="LeaveEachWeek">No more than so many at once.</param>
/// <param name="OnReturn">Whoever comes back from retirement has it.</param>
/// <param name="RichWeeks">Gold for so many weeks of wages is much.</param>
/// <param name="BrokeWeeks">Gold for fewer is little.</param>
public sealed record NeedNumbers(
    Key<NeedNumbers> Key,
    [property: FromBalance] SideNumbers Mercs,
    [property: FromBalance] SideNumbers Thralls,
    [property: FromBalance] Amount PointsForWork,
    [property: FromBalance] Share ThrallCounts,
    [property: FromBalance] Amount ControlForWork,
    [property: FromBalance] Seq<Amount> Defiance,
    [property: FromBalance] Amount WageForWork,
    Share TraitShare,
    Share MoodShare,
    Amount AvatarMood,
    Share Fed,
    int LeaveAfter,
    int LeaveEachWeek,
    Key<MoodKind> OnReturn,
    int RichWeeks,
    int BrokeWeeks) : IRow<NeedNumbers>
{
    public SideNumbers Of(Standing whose) => whose == Standing.Merc ? Mercs : Thralls;
}
