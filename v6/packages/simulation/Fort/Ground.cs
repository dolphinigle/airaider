using Misfits.Core;
using Misfits.Stock;

namespace Misfits.Fort;

/// <summary>Which places are open. Above the ground each stands on the one below; under it each hangs on the way down.</summary>
public static class Ground
{
    private static readonly Derived<TheGame, Seq<Spot>> Next = new("places that can be opened", (reading, _) => All(reading.The<FortNumbers>()).Where(where => WhyNotOpen(reading, where) is null).ToSeq());

    public static bool IsOpen(this Reading reading, Spot where) => reading.Row(FortState.Places.Table, where) is not null;

    /// <summary>All that are open, as one reads them.</summary>
    public static Seq<Spot> OpenPlaces(this Reading reading) => reading.Of(FortState.Places.Table).Keys.ToSeq();

    /// <summary>What could be opened now, if there is the gold.</summary>
    public static Seq<Spot> Openable(this Reading reading) => reading.Get(Next);

    /// <summary>Where the stair from this floor up stands. None: one of the two floors isn't there. Rooms may have gone since it was put there, so it moves aside.</summary>
    public static Amount? StairFrom(this Reading reading, int floor)
    {
        if (reading.Row(FortState.Stairs.Table, floor) is not { } stair) return null;
        if (HasRoomForStair(reading, floor, stair.Along)) return stair.Along;
        return Enumerable.Range(0, reading.The<FortNumbers>().Columns).Select(column => FirstIn(reading, column))
            .Where(along => HasRoomForStair(reading, floor, along))
            .OrderBy(along => Math.Abs((along - stair.Along).Hundredths))
            .Select(along => (Amount?)along).FirstOrDefault();
    }

    internal static void Add(Registry to)
    {
        to.Sells<OpenPlace>((reading, open) => WhyNotOpen(reading, open.Where), (reading, open) => PriceOf(reading, open.Where), (_, _) => Line.Of("fort/new-place"), (change, open, _) =>
        {
            change.OpenUp(open.Where);
            change.ClearLostSpots();
            change.Tell(new PlaceOpened(open.Where));
        });
        to.Command<ClosePlace>((reading, close) => WhyNotClose(reading, close.Where), (change, close) =>
        {
            change.Drop(FortState.Places, close.Where);
            change.ClearLostSpots();
            change.Tell(new PlaceClosed(close.Where));
        });
        to.Command<MoveStair>(
            (reading, move) => reading.StairFrom(move.From) is null ? Refusal.Because("fort/no-stair") : HasRoomForStair(reading, move.From, move.Along) ? null : Refusal.Because("fort/stair-leaves-its-floors"),
            (change, move) =>
            {
                change.Put(FortState.Stairs, move.From, new(move.Along));
                change.ClearLostSpots();
            });
        to.Offer<Spot>((_, where) => [new OpenPlace(where), new ClosePlace(where)]);
    }

    /// <summary>It is there, whatever it stands on. The first place of a new floor gets the stair.</summary>
    internal static void OpenUp(this Change change, Spot where)
    {
        if (!IsInside(change.Now.The<FortNumbers>(), where)) throw new ArgumentOutOfRangeException(nameof(where), $"The fort has no place {where}.");
        if (change.Now.IsOpen(where)) return;
        change.Put(FortState.Places, where, new(Building: null));
        int lower = where.Floor > Spot.Ground ? where.Floor - 1 : where.Floor;
        if (where.Floor != Spot.Ground && change.Now.StairFrom(lower) is null) change.Put(FortState.Stairs, lower, new(FirstIn(change.Now, where.Column)));
        foreach (int floor in new[] { where.Floor - 1, where.Floor }) StandBeforeWall(change, floor);
    }

    /// <summary>
    /// A stair looks best before the wall between two rooms, where it hides nobody. So as soon as there is one it moves there, unless the player has put it
    /// elsewhere; and not above the stair below, if there is another wall.
    /// </summary>
    private static void StandBeforeWall(Change change, int floor)
    {
        FortNumbers fort = change.Now.The<FortNumbers>();
        if (change.Now.Row(FortState.Stairs.Table, floor) is not { } stair || !Enumerable.Range(0, fort.Columns).Any(column => FirstIn(change.Now, column) == stair.Along)) return;
        Amount?[] others = [change.Now.StairFrom(floor - 1), change.Now.StairFrom(floor + 1)];
        Amount? wall = Enumerable.Range(1, fort.Columns - 1).Select(column => Amount.Of(column)).Where(along => HasRoomForStair(change.Now, floor, along) && !IsDecorated(along))
            .OrderBy(along => others.Contains(along)).ThenBy(along => Math.Abs((along - stair.Along).Hundredths)).Select(along => (Amount?)along).FirstOrDefault();
        if (wall is { } free) change.Put(FortState.Stairs, floor, new(free));

        bool IsDecorated(Amount along) => change.Now.DecorationAt(new(new((int)(along.Hundredths / Amount.Of(1).Hundredths) - 1, floor), IsWall: true)) is not null;
    }

    private static Refusal? WhyNotOpen(Reading reading, Spot where)
    {
        if (!IsInside(reading.The<FortNumbers>(), where)) return Refusal.Because("fort/outside");
        if (reading.IsOpen(where)) return Refusal.Because("fort/open-already");
        if (where.Floor == Spot.Ground || (where.Floor > Spot.Ground ? reading.IsOpen(Below(where)) : HoldingUp(where).Any(reading.IsOpen) || where.Floor == Spot.Ground - 1)) return null;
        return Refusal.Because(where.Floor > Spot.Ground ? "fort/nothing-below" : "fort/no-way-down");
    }

    private static Refusal? WhyNotClose(Reading reading, Spot where)
    {
        if (reading.Row(FortState.Places.Table, where) is not { } place) return Refusal.Because("fort/not-open");
        if (place.Building is { } building) return Refusal.Because("fort/something-stands-there", ("building", reading.BuildingName(building)));
        if (where.Floor == Spot.Ground) return Refusal.Because("fort/ground-stays");
        return where.Floor > Spot.Ground ? reading.IsOpen(Above(where)) ? Refusal.Because("fort/holds-one-above") : null : IsOnlyWayDown(reading, where) ? Refusal.Because("fort/only-way-down") : null;
    }

    /// <summary>Without it some dug place could no longer be reached: down from the first floor under the ground, then on to the sides.</summary>
    private static bool IsOnlyWayDown(Reading reading, Spot without)
    {
        Spot[] dug = [.. reading.OpenPlaces().Where(where => where.Floor < Spot.Ground && where != without)];
        HashSet<Spot> reached = [.. dug.Where(where => where.Floor == Spot.Ground - 1)];
        while (dug.Where(where => !reached.Contains(where) && HoldingUp(where).Any(reached.Contains)).ToList() is { Count: > 0 } next) reached.UnionWith(next);
        return reached.Count < dug.Length;
    }

    private static Cost PriceOf(Reading reading, Spot where) =>
        where.Floor == Spot.Ground ? Cost.Nothing : new() { Pays = [new(Holdings.Gold, reading.The<FortNumbers>().GoldPerFloor * Math.Abs(where.Floor))] };

    /// <summary>It needs floor below and above, as far as it reaches.</summary>
    private static bool HasRoomForStair(Reading reading, int floor, Amount along)
    {
        Amount reach = reading.The<FortNumbers>().StairReach;
        long left = (along - reach).Hundredths, right = (along + reach).Hundredths, place = Amount.Of(1).Hundredths;
        if (left < 0) return false;
        return Enumerable.Range((int)(left / place), (int)((right + place - 1) / place - left / place)).All(column => reading.IsOpen(new(column, floor)) && reading.IsOpen(new(column, floor + 1)));
    }

    private static Amount FirstIn(Reading reading, int column) => Amount.Of(column) + reading.The<FortNumbers>().FirstStair;
    private static bool IsInside(FortNumbers fort, Spot where) => where.Column >= 0 && where.Column < fort.Columns && where.Floor >= fort.Lowest && where.Floor <= fort.Highest;
    private static Spot Above(Spot where) => where with { Floor = where.Floor + 1 };
    private static Spot Below(Spot where) => where with { Floor = where.Floor - 1 };
    /// <summary>A dug place can be dug from any of these.</summary>
    private static Spot[] HoldingUp(Spot where) => [Above(where), where with { Column = where.Column - 1 }, where with { Column = where.Column + 1 }];

    private static IEnumerable<Spot> All(FortNumbers fort) =>
        from floor in Enumerable.Range(0, fort.Highest - fort.Lowest + 1)
        from column in Enumerable.Range(0, fort.Columns)
        select new Spot(column, fort.Highest - floor);
}
