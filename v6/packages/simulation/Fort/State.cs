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
/// <param name="Holds">What it keeps in use for its tiers and gold levels.</param>
public sealed record Building(Key<BuildingKind> Kind, int Tier, Seq<Id<Stock.SetAside>> Holds)
{
    public int GoldLevels { get; init; }
    /// <summary>Beyond those it had from the start.</summary>
    public int TilesBought { get; init; }
    public int AutoLevel { get; init; }
}

/// <summary>An upgrade that is bought.</summary>
/// <param name="Copies">How often.</param>
public sealed record Upgrade(Key<UpgradeKind> Kind, int Copies, Seq<Id<Stock.SetAside>> Holds)
{
    /// <summary>Only for what can be switched.</summary>
    public Toggle? Toggle { get; init; }
}

/// <param name="Step">How much it uses up, and so how much it does: from its own tier up to the best supplies of the building.</param>
/// <param name="IsUndone">Its Prestige is free again. It stays bought, so to have it back costs only that.</param>
public sealed record Toggle(bool IsOn, int Step, bool IsUndone)
{
    public bool Runs => IsOn && !IsUndone;
}

/// <summary>Where one decoration can stand: in a room, or in front of the wall between it and the next to the right.</summary>
public readonly record struct DecorationSpot(Spot Place, bool IsWall) : IComparable<DecorationSpot>
{
    public int CompareTo(DecorationSpot other) => Place != other.Place ? Place.CompareTo(other.Place) : IsWall.CompareTo(other.IsWall);
    public override string ToString() => IsWall ? $"{Place}|" : $"{Place}";
}

public sealed record StandingDecoration(Key<Decoration> Decoration, bool IsFlipped);

/// <summary>This company has the decoration.</summary>
internal sealed record Won;

/// <summary>The stair from a floor up to the next.</summary>
/// <param name="Along">The middle of it, in places from the left end of the fort.</param>
internal sealed record Stair(Amount Along);

/// <summary>What a new company may build in its first week.</summary>
/// <param name="Only">Nothing else. None: whatever it likes.</param>
internal sealed record Beginning(Seq<Key<BuildingKind>> Only);

internal static class FortState
{
    public static readonly Pen<Beginning> Beginning = new("fort-beginning", 1, new([]));
    public static readonly TablePen<Spot, Place> Places = new("places", 1);
    public static readonly TablePen<Key<BuildingKind>, Building> Buildings = new("buildings", 1);
    public static readonly TablePen<Key<UpgradeKind>, Upgrade> Upgrades = new("upgrades", 1);
    public static readonly TablePen<Key<Decoration>, Won> Won = new("won-decorations", 1);
    public static readonly TablePen<DecorationSpot, StandingDecoration> Decorations = new("decorations", 1);
    /// <summary>By the lower of the two floors.</summary>
    public static readonly TablePen<int, Stair> Stairs = new("stairs", 1);
}
