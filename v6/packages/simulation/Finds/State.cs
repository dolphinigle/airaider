using Misfits.Core;
using Misfits.Fort;
using Misfits.Relics;
using Misfits.Units;

namespace Misfits.Finds;

/// <summary>Something won or given that nobody has opened yet. Who or what is behind the cover is made already.</summary>
/// <param name="Week">In which it came.</param>
public sealed record Find(Id<Find> Id, FindKind Kind, Star Star, Source From, int Week)
{
    /// <summary>What is promised about somebody.</summary>
    public Seq<Lean> Leans { get; init; } = [];
    public Id<Unit>? Unit { get; init; }
    public Id<Relic>? Relic { get; init; }
    /// <summary>Of a relic or a chest, in gold.</summary>
    public Amount? Worth { get; init; }
    /// <summary>What it looks like, kept as it was thrown: a chest which of those of its star, from 0; whatever is covered one of its covers (<see cref="Covering.CoversOf"/>).</summary>
    public int Picture { get; init; }
    /// <summary>In a chest: what is ours as soon as it is opened.</summary>
    public Seq<Loot> Inside { get; init; } = [];
    /// <summary>It lies in this chest, and nobody knows of it.</summary>
    public Id<Find>? Within { get; init; }
}

/// <summary>Somebody we have seen and not yet taken in.</summary>
/// <param name="WeeksLeft">With this one.</param>
public sealed record Waiting(int WeeksLeft, Source From)
{
    /// <summary>They go at the end of the week.</summary>
    public bool IsTurnedAway { get; init; }
}

/// <summary>What a building's notice asks for.</summary>
/// <param name="ForAll">Peoples and genders are asked of everybody of the kind, not only of those this building finds.</param>
public sealed record Wish(Key<Skill>? Skill, Seq<Key<People>> Peoples, Seq<Gender> Genders, bool ForAll)
{
    public static readonly Wish None = new(null, [], [], ForAll: false);
}

/// <param name="HadFirst">From then on there is a page for them.</param>
internal sealed record FindCounts(bool HadFirst);

internal static class FindState
{
    public static readonly TablePen<Id<Find>, Find> Unopened = new("unopened", 1);
    public static readonly TablePen<Id<Unit>, Waiting> Waiting = new("waiting", 1);
    public static readonly TablePen<Key<BuildingKind>, Wish> Wishes = new("wishes", 1);
    public static readonly Pen<FindCounts> Counts = new("find-counts", 1, new(HadFirst: false));
}
