using Misfits.Core;
using Misfits.Stock;

namespace Misfits.Fort;

/// <summary>What stands where, and how it gets there.</summary>
public static class Constructing
{
    /// <summary>The start of a fort: the three places in the middle of the ground are open (D-1103 point 4676), the gate between the others. What stands from the first day is at its left, and whoever finds no room there is upstairs.</summary>
    public static void Found(this Change change, Seq<Key<BuildingKind>> buildings)
    {
        FortNumbers fort = change.Now.The<FortNumbers>();
        for (int column = fort.Middle - 1; column <= fort.Middle + 1; column++) change.OpenUp(new(column, Spot.Ground));
        Key<BuildingKind>[] others = [.. buildings.Where(kind => change.Now.Def(kind).Stands != Stands.InTheMiddle)];
        foreach (Key<BuildingKind> gate in buildings.Except(others)) change.Place(gate, tier: 1, new(fort.Middle, Spot.Ground));
        int first = Math.Max(0, fort.Middle - others.Length);
        for (int number = 0; number < others.Length; number++) change.Place(others[number], tier: 1, number < fort.Middle ? new(first + number, Spot.Ground) : new(fort.Middle - 1, Spot.Ground + 1));
    }

    /// <summary>It can't be built until somebody opens it.</summary>
    public static void Close(this Change change, Key<BuildingKind> building, Line until) => change.Put(FortState.Closed, building, new(until));

    public static void Open(this Change change, Key<BuildingKind> building) => change.Drop(FortState.Closed, building);

    /// <summary>None: it is open.</summary>
    public static Line? ClosedUntil(this Reading reading, Key<BuildingKind> building) => reading.Row(FortState.Closed.Table, building)?.Until;

    /// <summary>Puts it there without a price, and opens the place for it: the building, or one more room of it.</summary>
    /// <param name="tier">Of the building. One that stands has its own.</param>
    public static void Place(this Change change, Key<BuildingKind> building, int tier, Spot where)
    {
        change.OpenUp(where);
        if (WhyNotThere(change.Now, building, where) is { } no) throw new InvalidOperationException($"{building} at {where}: {no.Why.Key}.");
        if (change.Now.Standing(building) is not { } stands)
        {
            Begin(change, building, tier, where, held: null);
            return;
        }
        if (stands.Tier != tier) throw new InvalidOperationException($"{building} stands already, at tier {stands.Tier}.");
        AddTo(change, building, where);
    }

    /// <summary>Where it could be put now, the nearest to the ground first.</summary>
    public static Seq<Spot> PlacesFor(this Reading reading, Key<BuildingKind> building) => reading.OpenPlaces()
        .Where(where => WhyNotThere(reading, building, where) is null)
        .OrderBy(where => Math.Abs(where.Floor)).ThenByDescending(where => where.Floor).ThenBy(where => where.Column)
        .ToSeq();

    /// <summary>It belongs on such a place, whether that is open and free or not.</summary>
    public static bool Suits(this Reading reading, Key<BuildingKind> building, Spot where) => WhyNotAllowed(reading, building, where) is null;

    /// <summary>It stands, and its tier allows one more room of it, whatever that costs.</summary>
    public static bool MayGetRoom(this Reading reading, Key<BuildingKind> building) => NextRoomOf(reading, building) is { } room && reading.Standing(building)!.Tier >= room.Tier;

    internal static void Add(Registry to)
    {
        to.Sells<Build>(WhyNotBuild, (reading, build) => reading.Def(build.Building).Build, (reading, build) => Why(reading, "fort/built", build.Building), (change, build, held) => Begin(change, build.Building, tier: 1, build.Where, held));
        to.Sells<AddRoom>(WhyNotAdd, (reading, add) => NextRoomOf(reading, add.Building)?.Cost ?? Cost.Nothing, (reading, add) => Why(reading, "fort/new-room", add.Building), (change, add, _) => AddTo(change, add.Building, add.Where));
        to.Command<Demolish>(WhyNotDemolish, (change, demolish) =>
        {
            Key<BuildingKind> building = change.Now.BuildingAt(demolish.Room)!.Value;
            change.Put(FortState.Places, demolish.Room, new(Building: null));
            change.Tell(new RoomDemolished(building, demolish.Room));
        });
        to.Command<MoveBuilding>(WhyNotMove, (change, move) =>
        {
            (Key<BuildingKind> moved, Key<BuildingKind>? other) = (change.Now.BuildingAt(move.From)!.Value, change.Now.BuildingAt(move.To));
            change.Put(FortState.Places, move.To, new(moved));
            change.Put(FortState.Places, move.From, new(other));
            change.Tell(new BuildingMoved(moved, move.From, move.To));
        });
        to.Sells<RaiseTier>(WhyNotRaise, (reading, raise) => NextTierOf(reading, raise.Building)?.Cost ?? Cost.Nothing, (reading, raise) => Why(reading, "fort/next-tier", raise.Building), (change, raise, held) =>
        {
            Building building = change.Now.Standing(raise.Building)!;
            change.Put(FortState.Buildings, raise.Building, building with { Tier = building.Tier + 1, Holds = [.. building.Holds, .. Holding(held)] });
            change.Tell(new TierRaised(raise.Building, building.Tier + 1));
        });
        to.Offer<Key<BuildingKind>>((_, building) => [new RaiseTier(building)]);
    }

    private static void Begin(Change change, Key<BuildingKind> building, int tier, Spot where, Id<SetAside>? held)
    {
        change.Put(FortState.Places, where, new(building));
        change.Put(FortState.Buildings, building, new(building, tier, Holding(held)));
        change.Tell(new BuildingBuilt(building, where));
    }

    private static void AddTo(Change change, Key<BuildingKind> building, Spot where)
    {
        change.Put(FortState.Places, where, new(building));
        change.Tell(new RoomAdded(building, where));
    }

    private static Refusal? WhyNotBuild(Reading reading, Build build)
    {
        if (reading.Standing(build.Building) is not null) return Refusal.Because("fort/stands-already", ("building", reading.BuildingName(build.Building)));
        if (reading.ClosedUntil(build.Building) is { } until) return new(until);
        foreach (Seq<Key<BuildingKind>> anyOf in reading.Def(build.Building).Needs)
            if (!anyOf.Any(needed => reading.Standing(needed) is not null))
                return Refusal.Because("fort/needs-first", ("buildings", anyOf.Select(reading.BuildingName).Aggregate((first, next) => Line.Of("fort/or", ("first", first), ("next", next)))));
        return WhyNotThere(reading, build.Building, build.Where);
    }

    private static Refusal? WhyNotAdd(Reading reading, AddRoom add)
    {
        if (reading.Standing(add.Building) is not { } building) return Refusal.Because("fort/not-built");
        if (NextRoomOf(reading, add.Building) is not { } room) return Refusal.Because("fort/one-room-only");
        return building.Tier < room.Tier ? Refusal.Because("fort/needs-tier", ("tier", Amount.Of(room.Tier))) : WhyNotThere(reading, add.Building, add.Where);
    }

    /// <summary>Why it can't be put on this place, whatever it costs.</summary>
    private static Refusal? WhyNotThere(Reading reading, Key<BuildingKind> building, Spot where) =>
        !reading.IsOpen(where) ? Refusal.Because("fort/not-open")
        : reading.BuildingAt(where) is { } other ? Refusal.Because("fort/something-stands-there", ("building", reading.BuildingName(other)))
        : WhyNotAllowed(reading, building, where);

    private static Refusal? WhyNotDemolish(Reading reading, Demolish demolish)
    {
        if (reading.BuildingAt(demolish.Room) is not { } building) return Refusal.Because("fort/nothing-there");
        if (reading.FurtherRooms(building) is null) return Refusal.Because("fort/stays-for-good", ("building", reading.BuildingName(building)));
        return reading.RoomsOf(building).Count == 1 ? Refusal.Because("fort/last-room", ("building", reading.BuildingName(building))) : null;
    }

    private static Refusal? WhyNotMove(Reading reading, MoveBuilding move)
    {
        if (reading.BuildingAt(move.From) is not { } moved) return Refusal.Because("fort/nothing-there");
        if (!reading.IsOpen(move.To)) return Refusal.Because("fort/not-open");
        Key<BuildingKind>? other = reading.BuildingAt(move.To);
        if (moved == other) return Refusal.Because("fort/stands-there-already", ("building", reading.BuildingName(moved)));
        return WhyNotAllowed(reading, moved, move.To) ?? (other is { } there ? WhyNotAllowed(reading, there, move.From) : null);
    }

    private static Refusal? WhyNotRaise(Reading reading, RaiseTier raise) =>
        reading.Standing(raise.Building) is null ? Refusal.Because("fort/not-built") : NextTierOf(reading, raise.Building) is null ? Refusal.Because("fort/highest-tier") : null;

    private static (int Tier, Cost Cost)? NextTierOf(Reading reading, Key<BuildingKind> building) =>
        reading.Standing(building) is { } standing && reading.Def(building) is var kind && standing.Tier < kind.HighestTier ? (standing.Tier + 1, kind.Raise[standing.Tier - 1]) : null;

    /// <summary>The tier the building must have for it, and its price. The second room is the first further one.</summary>
    private static (int Tier, Cost Cost)? NextRoomOf(Reading reading, Key<BuildingKind> building) =>
        reading.FurtherRooms(building) is { } room && reading.RoomsOf(building).Count is var further and > 0 ? (room.TierOf(further), room.CostOf(further)) : null;

    private static Refusal? WhyNotAllowed(Reading reading, Key<BuildingKind> building, Spot where)
    {
        (bool isAllowed, string only) = reading.Def(building).Stands switch
        {
            Stands.OnGround => (where.Floor == Spot.Ground, "fort/on-ground-only"),
            Stands.BelowGround => (where.Floor < Spot.Ground, "fort/below-ground-only"),
            Stands.OnGroundOrBelow => (where.Floor <= Spot.Ground, "fort/not-upstairs"),
            Stands.InTheMiddle => (where == new Spot(reading.The<FortNumbers>().Middle, Spot.Ground), "fort/in-the-middle-only"),
            _ => (true, ""),
        };
        return isAllowed ? null : new(Line.Of(only, ("building", reading.BuildingName(building))));
    }

    private static Line Why(Reading reading, string text, Key<BuildingKind> building) => Line.Of(text, ("building", reading.BuildingName(building)));

    private static Seq<Id<SetAside>> Holding(Id<SetAside>? held) => held is { } id ? [id] : [];
}
