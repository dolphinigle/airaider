using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relics;

/// <param name="Value">In gold. It says what a relic may do, its stars how strongly.</param>
/// <param name="Effects">In the order in which they were dealt.</param>
/// <param name="From">Where it was found.</param>
public sealed record Relic(Id<Relic> Id, Star Star, Amount Value, Seq<OwnEffect> Effects, Key<RelicThing> Thing, int FoundIn, Line From)
{
    /// <summary>None: it lies in the stock.</summary>
    public Id<Unit>? Holder { get; init; }
    /// <summary>Not yet: it is still covered, and only who has the finds knows of it.</summary>
    public bool IsOpened { get; init; }
}

public sealed record OwnEffect(Key<RelicEffect> Effect, Star Star);

/// <param name="Relics">Up to two.</param>
internal sealed record Combinator(Seq<Id<Relic>> Relics);

internal static class RelicState
{
    public static readonly TablePen<Id<Relic>, Relic> Relics = new("relics", 1);
    public static readonly Pen<Combinator> Combinator = new("combinator", 1, new([]));
}
