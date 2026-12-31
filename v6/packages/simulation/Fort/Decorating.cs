using Misfits.Core;

namespace Misfits.Fort;

/// <summary>What was won and where it stands. Looks only. A spot belongs to its place: whatever is built or moved there, it stays.</summary>
public static class Decorating
{
    private static readonly Derived<TheGame, Seq<DecorationSpot>> AllSpots = new("spots for decorations", (reading, _) => reading.OpenPlaces()
        .SelectMany(place => new[] { new DecorationSpot(place, IsWall: false), new DecorationSpot(place, IsWall: true) })
        .Where(where => IsThere(reading, where)).ToSeq());

    public static void Win(this Change change, Key<Decoration> decoration)
    {
        if (change.Now.HasWon(decoration)) return;
        change.Put(FortState.Won, decoration, new());
        change.Tell(new DecorationWon(decoration));
    }

    public static bool HasWon(this Reading reading, Key<Decoration> decoration) => reading.Row(FortState.Won.Table, decoration) is not null;

    public static StandingDecoration? DecorationAt(this Reading reading, DecorationSpot where) => reading.Row(FortState.Decorations.Table, where);

    /// <summary>Everywhere it stands.</summary>
    public static Seq<DecorationSpot> SpotsOf(this Reading reading, Key<Decoration> decoration) =>
        reading.Of(FortState.Decorations.Table).Where(one => one.Value.Decoration == decoration).Select(one => one.Key).ToSeq();

    /// <summary>What can be put up: all that was won, but for the ones of a kind that stand somewhere.</summary>
    public static Seq<Key<Decoration>> Chest(this Reading reading) =>
        reading.Of(FortState.Won.Table).Keys.Where(decoration => reading.Def(decoration).IsUnlimited || reading.SpotsOf(decoration).Count == 0).ToSeq();

    /// <summary>Where it could go without taking another down.</summary>
    public static Seq<DecorationSpot> FreeSpots(this Reading reading, Key<Decoration> decoration) =>
        reading.Get(AllSpots).Where(where => (!where.IsWall || reading.Def(decoration).FitsWall) && reading.DecorationAt(where) is null).ToSeq();

    internal static void Add(Registry to)
    {
        to.Command<PutUp>(WhyNotPutUp, (change, put) =>
        {
            bool isFlipped = false;
            if (!change.Now.Def(put.Decoration).IsUnlimited)
                foreach (DecorationSpot old in change.Now.SpotsOf(put.Decoration))
                {
                    isFlipped = change.Now.DecorationAt(old)!.IsFlipped;
                    change.Drop(FortState.Decorations, old);
                }
            change.Put(FortState.Decorations, put.Where, new(put.Decoration, isFlipped));
            change.Tell(new DecorationPutUp(put.Decoration, put.Where));
        });
        to.Command<TakeDown>((reading, take) => WhyNotTouch(reading, take.Where), (change, take) => change.Drop(FortState.Decorations, take.Where));
        to.Command<Flip>((reading, flip) => WhyNotTouch(reading, flip.Where), (change, flip) =>
        {
            StandingDecoration standing = change.Now.DecorationAt(flip.Where)!;
            change.Put(FortState.Decorations, flip.Where, standing with { IsFlipped = !standing.IsFlipped });
        });
        to.Effect<Win>((change, win, _, _) => change.Win(win.Decoration));
    }

    /// <summary>Where a place has gone, or a stair stands now, the decoration goes back to the chest.</summary>
    internal static void ClearLostSpots(this Change change)
    {
        foreach (DecorationSpot where in change.Now.Of(FortState.Decorations.Table).Keys)
            if (!IsThere(change.Now, where)) change.Drop(FortState.Decorations, where);
    }

    private static Refusal? WhyNotPutUp(Reading reading, PutUp put)
    {
        if (!reading.HasWon(put.Decoration)) return Refusal.Because("fort/not-won");
        if (!IsThere(reading, put.Where)) return Refusal.Because("fort/no-room-for-decoration");
        if (put.Where.IsWall && !reading.Def(put.Decoration).FitsWall) return Refusal.Because("fort/too-wide-for-wall");
        return reading.DecorationAt(put.Where)?.Decoration == put.Decoration ? Refusal.Because("fort/is-there-already") : null;
    }

    private static Refusal? WhyNotTouch(Reading reading, DecorationSpot where) => reading.DecorationAt(where) is null ? Refusal.Because("fort/no-decoration") : null;

    /// <summary>A wall has rooms on both sides and no stair in front of it.</summary>
    private static bool IsThere(Reading reading, DecorationSpot where)
    {
        if (!reading.IsOpen(where.Place)) return false;
        if (!where.IsWall) return true;
        if (!reading.IsOpen(where.Place with { Column = where.Place.Column + 1 })) return false;
        Amount wall = Amount.Of(where.Place.Column + 1), reach = reading.The<FortNumbers>().StairReach;
        return reading.StairFrom(where.Place.Floor) is not { } stair || stair + reach <= wall || stair - reach >= wall;
    }
}
