using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relations;

/// <summary>What one trait does to feelings. A trait without a row does nothing to them.</summary>
public sealed record TraitInLove(Key<TraitInLove> Key, Key<Trait> Trait) : IRow<TraitInLove>
{
    /// <summary>What it adds to the opinion of who could fall for them.</summary>
    public int Looks { get; init; }
    /// <summary>What it adds to everybody's opinion of them, and to theirs of everybody.</summary>
    public int Manner { get; init; }
    /// <summary>How often they fall in love.</summary>
    public Share FallsInLove { get; init; } = Share.All;
    /// <summary>How often a couple breaks up in which one has it.</summary>
    public Share BreaksUp { get; init; } = Share.All;
    /// <summary>How often a couple has a child in which one has it.</summary>
    public Share HasChildren { get; init; } = Share.All;
}
