using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Prestige;

/// <summary>What the last count found besides the Prestige itself, which lies with the stores.</summary>
/// <param name="AtHome">What there would be if nobody were away. Never less than there is.</param>
/// <param name="Covered">How much of what is in use is there. All of it, too, in a week of grace.</param>
/// <param name="GraceUsed">Of all weeks of grace.</param>
/// <param name="OnGrace">This week costs nothing, however little there is.</param>
public sealed record Renown(Amount AtHome, Share Covered, int GraceUsed, bool OnGrace);

/// <param name="Week">When it was paid.</param>
/// <param name="IsWaiting">What it gives comes with the event of its tier.</param>
public sealed record PaidRung(int Week, bool IsWaiting);

/// <param name="Things">Kinds of enemies, places, traits, and the week in which each was met first. None is ever removed.</param>
internal sealed record Collection(ImmutableSortedDictionary<string, int> Things)
{
    public static readonly Collection Empty = new(ImmutableSortedDictionary.Create<string, int>(StringComparer.Ordinal));
}

internal static class PrestigeState
{
    public static readonly Pen<Renown> Renown = new("renown", 1, new(Amount.Zero, Share.All, GraceUsed: 0, OnGrace: false));
    public static readonly TablePen<Key<Rung>, PaidRung> Rungs = new("rungs", 1);
    public static readonly TablePen<Measure, Collection> Collections = new("collections", 1);
}
