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
[Words("name")]
public sealed record Need(Key<Need> Key, int Order, Standing Whose, [property: FromBalance] Amount Missed) : IRow<Need>
{
    public bool IsBasic { get; init; }
    /// <summary>Whoever goes without it for too long leaves.</summary>
    public bool MakesLeave { get; init; }
    /// <summary>Before its building stands everybody gets its first goods, which then make nobody happier.</summary>
    public bool HasRations { get; init; }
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
[Words("name")]
public sealed record MoodKind(Key<MoodKind> Key) : IRow<MoodKind>
{
    /// <summary>In hundredths of what the next level of the merc or thrall needs.</summary>
    public int Points { get; init; }
    /// <summary>It fades over these; none: it stays until it is ended.</summary>
    public int Weeks { get; init; }
    /// <summary>In place of points: the same for everybody.</summary>
    public Amount? Always { get; init; }
}
