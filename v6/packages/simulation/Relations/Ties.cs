using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relations;

/// <summary>One of somebody's pairs, seen from them.</summary>
internal readonly record struct Side(Id<Unit> Unit, Id<Unit> Other, Pair Pair);

/// <summary>Who means something to whom.</summary>
public static class Ties
{
    private static readonly Index<Id<Unit>, Side> ByUnit = new("pairs by unit",
        reading => reading.Of(RelationState.Pairs.Table).SelectMany(row => new Side[] { new(row.Key.First, row.Key.Second, row.Value), new(row.Key.Second, row.Key.First, row.Value) }), side => side.Unit);

    public static bool HasFriendAmong(this Reading reading, Id<Unit> unit, IEnumerable<Id<Unit>> others) => others.Any(other => other != unit && reading.PairAt(unit, other).AreFriendly);

    public static bool HasRivalAmong(this Reading reading, Id<Unit> unit, IEnumerable<Id<Unit>> others) => others.Any(other => other != unit && reading.PairAt(unit, other).AreHostile);

    /// <summary>With people who are here.</summary>
    internal static IEnumerable<Side> SidesOf(this Reading reading, Id<Unit> unit) => reading.EverySideOf(unit).Where(side => side.Pair.StillSince is null);

    /// <summary>Also with those who are retired.</summary>
    internal static Seq<Side> EverySideOf(this Reading reading, Id<Unit> unit) => reading.At(ByUnit, unit);

    internal static void PutPair(this Change change, Id<Unit> a, Id<Unit> b, Pair pair)
    {
        if (pair.Equals(Pair.Strangers)) change.Drop(RelationState.Pairs, PairOf.These(a, b));
        else change.Put(RelationState.Pairs, PairOf.These(a, b), pair);
    }
}
