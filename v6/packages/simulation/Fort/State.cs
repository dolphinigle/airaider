using Misfits.Core;

namespace Misfits.Fort;

/// <summary>Where a room is or could be. Columns go from 0 at the left; floor 0 is the ground.</summary>
public readonly record struct Spot(int Column, int Floor) : IComparable<Spot>
{
    public const int Ground = 0;

    /// <summary>As one reads: the highest floor first, each from the left.</summary>
    public int CompareTo(Spot other) => Floor != other.Floor ? other.Floor.CompareTo(Floor) : Column.CompareTo(other.Column);
    public override string ToString() => $"{Column}:{Floor}";
}

/// <summary>An open place. A closed one has no row.</summary>
/// <param name="Building">What stands there, or nothing yet.</param>
internal sealed record Place(Key<BuildingKind>? Building);

/// <summary>A building that stands. There is one of each kind, however many rooms it has, so its kind is its name.</summary>
/// <param name="Holds">What it keeps in use for its tiers.</param>
public sealed record Building(Key<BuildingKind> Kind, int Tier, Seq<Id<Stock.SetAside>> Holds);

/// <summary>The stair from a floor up to the next.</summary>
/// <param name="Along">The middle of it, in places from the left end of the fort.</param>
internal sealed record Stair(Amount Along);

internal static class FortState
{
    public static readonly TablePen<Spot, Place> Places = new("places", 1);
    public static readonly TablePen<Key<BuildingKind>, Building> Buildings = new("buildings", 1);
    /// <summary>By the lower of the two floors.</summary>
    public static readonly TablePen<int, Stair> Stairs = new("stairs", 1);
}
