using Misfits.Core;

namespace Misfits.Units;

/// <summary>How an attack is done, as the fight shows it: docs/design/particles.md section 3, whose words these are. The looks of the cast have it in the marks beside their sheets.</summary>
/// <param name="Way">"swing", "shoot".</param>
public sealed record AttackSeen(string Way)
{
    /// <summary>None: the weapon or the body itself strikes them.</summary>
    public Flying? Flies { get; init; }
    /// <summary>What comes off it all the while: "embers". None: nothing.</summary>
    public string? Sheds { get; init; }
}

/// <summary>What flies at the enemy.</summary>
/// <param name="What">"arrow", "ball".</param>
/// <param name="Path">How it gets there: "straight", "arc".</param>
/// <param name="Together">They leave at the same moment, not one after the other.</param>
public sealed record Flying(string What, int Count, string Path, bool Together)
{
    /// <summary>#ff7a1a. None: that of the thing itself, or of its element.</summary>
    public string? Colour { get; init; }
}

/// <summary>The words an AI may choose from when it makes up an attack.</summary>
/// <param name="Flying">Odd things are not among them (D-1103 point 4470): only sheets that are drawn already have those.</param>
public sealed record AttackSeenWords(Key<AttackSeenWords> Key, Seq<string> Ways, Seq<string> Flying, Seq<string> Paths, Seq<string> Sheds, int MostAtOnce) : IRow<AttackSeenWords>;
