using Misfits.Core;
using Misfits.Stock;

namespace Misfits.Fort;

/// <summary>What a building raises of itself.</summary>
public sealed record InBuilding(Key<BuildingKind> Building) : Whom;

/// <summary>One of the buildings that can do something, and how it can.</summary>
public sealed record Able<T>(Building Building, T Ability) where T : Ability;

public sealed record BuildingStands(Key<BuildingKind> Building) : Condition
{
    public int Tier { get; init; } = 1;
    public int Rooms { get; init; } = 1;
}

/// <summary>What stands in the fort and what it can do. Other systems ask what is possible, never for a building by its name.</summary>
public static class Standings
{
    private static readonly Index<Key<BuildingKind>, (Key<BuildingKind> Building, Spot Where)> Rooms = new("rooms of a building",
        reading => from place in reading.Of(FortState.Places.Table) where place.Value.Building is not null select (place.Value.Building!.Value, place.Key),
        room => room.Building);
    private static readonly Derived<TheGame, Seq<Building>> InOrder = new("buildings in order", (reading, _) =>
        reading.Of(FortState.Buildings.Table).Values.OrderBy(building => reading.Def(building.Kind).Order).ToSeq());
    // Content never changes, so this is worked out once.
    private static readonly Derived<Key<BuildingKind>, Seq<Key<UpgradeKind>>> Upgrades = new("upgrades there are for a building", (reading, building) =>
        reading.Defs<UpgradeKind>().Where(upgrade => upgrade.Building == building).Select(upgrade => upgrade.Key).ToSeq());

    /// <summary>Nothing, when it isn't built.</summary>
    public static Building? Standing(this Reading reading, Key<BuildingKind> building) => reading.Row(FortState.Buildings.Table, building);

    /// <summary>All that stand, in the order in which they work.</summary>
    public static Seq<Building> Buildings(this Reading reading) => reading.Get(InOrder);

    public static Key<BuildingKind>? BuildingAt(this Reading reading, Spot where) => reading.Row(FortState.Places.Table, where)?.Building;

    /// <summary>Every room it has.</summary>
    public static Seq<Spot> RoomsOf(this Reading reading, Key<BuildingKind> building) => reading.At(Rooms, building).Select(room => room.Where).ToSeq();

    /// <summary>What it is called at its tier; before it is built, at the first.</summary>
    public static Line BuildingName(this Reading reading, Key<BuildingKind> building) => NameAt(building, reading.Standing(building)?.Tier ?? 1);

    /// <summary>All that can do this, in the order in which they work.</summary>
    public static Seq<Able<T>> Able<T>(this Reading reading) where T : Ability => reading.Get(WhoCan<T>.All);

    /// <summary>The Prestige it keeps in use.</summary>
    public static Amount PrestigeHeldBy(this Reading reading, Key<BuildingKind> building) => (reading.Standing(building)?.Holds ?? [])
        .Concat(reading.UpgradesOf(building).SelectMany(upgrade => upgrade.Holds))
        .SelectMany(id => reading.SetAside(id)?.What ?? [])
        .Aggregate(Amount.Zero, (sum, price) => sum + price.HowMuch);

    /// <summary>How many mercs, or captives and thralls, can sleep here.</summary>
    public static int Beds(this Reading reading, Units.Standing whom) =>
        reading.Able<Houses>().Where(house => house.Ability.Whom == whom).Sum(house => house.Ability.Each * reading.RoomsOf(house.Building.Kind).Count);

    internal static IEnumerable<UpgradeKind> UpgradesFor(this Reading reading, Key<BuildingKind> building) => reading.Get(Upgrades, building).Select(reading.Def);

    /// <summary>What a further room of it takes. Nothing, when it is a building of one room.</summary>
    internal static UpgradeKind? FurtherRooms(this Reading reading, Key<BuildingKind> building) => reading.UpgradesFor(building).FirstOrDefault(upgrade => upgrade.Group == UpgradeGroup.Room);

    internal static IEnumerable<Bonus> Given(Reading reading, Stat stat) => reading.Buildings().SelectMany(building =>
    {
        BuildingKind kind = reading.Def(building.Kind);
        Line why = Line.Of("fort/at-tier", ("building", reading.BuildingName(building.Kind)), ("tier", Amount.Of(building.Tier)));
        InBuilding here = new(building.Kind);
        return reading.Give(stat, kind.EachTier, why, here, Cast.Nobody, Share.All * (building.Tier - 1))
            .Concat(reading.Give(stat, OfGoldLevel(reading, kind), Line.Of("fort/gold-levels", ("name", Line.Of($"fort/buildings/{building.Kind}/gold-level")), ("level", Amount.Of(building.GoldLevels))), here, Cast.Nobody, Share.All * building.GoldLevels))
            .Concat(reading.Working(building.Kind).SelectMany(upgrade => reading.Give(stat, reading.Def(upgrade.Kind).Bonuses, Line.Of("fort/upgrade", ("upgrade", reading.UpgradeName(upgrade.Kind))), here, Cast.Nobody, Share.All * upgrade.Copies)))
            .Concat(kind.FromTiers.Where(from => from.Tier <= building.Tier).SelectMany(from => reading.Give(stat, from.Bonuses, why, here, Cast.Nobody, Share.All)))
            .Where(bonus => bonus.Share != Share.None || bonus.Plus != 0);
    });

    /// <summary>It raises what a tier raises.</summary>
    private static Seq<BonusRow> OfGoldLevel(Reading reading, BuildingKind kind) =>
        kind.HasGoldLevels ? kind.EachTier.Select(row => row with { Share = reading.The<FortNumbers>().GoldLevels.Each }).ToSeq() : [];

    /// <summary>What was bought for it and isn't switched off or undone.</summary>
    internal static IEnumerable<Upgrade> Working(this Reading reading, Key<BuildingKind> building) => reading.UpgradesOf(building).Where(upgrade => upgrade.Toggle is not { Runs: false });

    internal static bool Holds(Reading reading, BuildingStands asked, Cast _) =>
        reading.Standing(asked.Building) is { } building && building.Tier >= asked.Tier && reading.RoomsOf(asked.Building).Count >= asked.Rooms;

    private static Line NameAt(Key<BuildingKind> building, int tier) => Line.Of($"fort/buildings/{building}/{BuildingKind.NameOf(tier)}");
}

/// <summary>Asked for by nearly every rule, so it is kept for each kind of ability.</summary>
file static class WhoCan<T> where T : Ability
{
    public static readonly Derived<TheGame, Seq<Able<T>>> All = new($"who can: {typeof(T).Name}", (reading, _) =>
        reading.Buildings().SelectMany(building => reading.Def(building.Kind).Can.Concat(reading.Working(building.Kind).SelectMany(upgrade => reading.Def(upgrade.Kind).Can))
            .OfType<T>().Select(ability => new Able<T>(building, ability))).ToSeq());
}
