using Misfits.Captives;
using Misfits.Core;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Finds;

/// <summary>Those we have seen wait a few weeks for a word. Until they are taken in they count for nothing: they have no bed, no food, no friends here.</summary>
public static class WhoStays
{
    /// <summary>Whoever goes soonest first.</summary>
    public static Seq<(Id<Unit> Unit, Waiting Waiting)> WhoWaits(this Reading reading) => reading.Of(FindState.Waiting.Table).OrderBy(one => one.Value.WeeksLeft).ThenBy(one => one.Key).Select(one => (one.Key, one.Value)).ToSeq();

    public static Waiting? WaitingOf(this Reading reading, Id<Unit> unit) => reading.Row(FindState.Waiting.Table, unit);

    internal static void Add(Registry to)
    {
        to.Command<Hire>((reading, hire) => WhyNot(reading, hire.Unit, Standing.Merc) ?? (reading.FreeBeds(Standing.Merc) == 0 ? Refusal.Because("finds/no-bed") : null), (change, hire) =>
            change.Tell(new UnitHired(hire.Unit, TakeIn(change, hire.Unit, Standing.Merc, Arrival.Hired))));
        to.Command<Capture>((reading, capture) => WhyNot(reading, capture.Unit, Standing.Captive) ?? (reading.FreePens() == 0 ? Refusal.Because("finds/no-pen") : null), (change, capture) =>
            change.Tell(new UnitCaptured(capture.Unit, TakeIn(change, capture.Unit, Standing.Captive, Arrival.Captured))));
        to.Command<TurnAway>((reading, away) => WhyNotMark(reading, away.Units, isTurnedAway: false), (change, away) => Mark(change, away.Units, isTurnedAway: true));
        to.Command<UndoTurnAway>((reading, undo) => WhyNotMark(reading, undo.Units, isTurnedAway: true), (change, undo) => Mark(change, undo.Units, isTurnedAway: false));
        to.Offer<Id<Unit>>((reading, unit) => reading.WaitingOf(unit) is not { } waiting ? [] :
        [
            reading.Unit(unit).MadeAs == Standing.Merc ? new Hire(unit) : new Capture(unit),
            waiting.IsTurnedAway ? new UndoTurnAway([unit]) : new TurnAway([unit]),
        ]);
    }

    /// <summary>Whoever was turned away goes; the others have waited one week more, and go when it was the last.</summary>
    internal static void WaitingLeave(Change change)
    {
        foreach ((Id<Unit> unit, Waiting waiting) in change.Now.Of(FindState.Waiting.Table))
        {
            if (waiting is { IsTurnedAway: false, WeeksLeft: > 1 })
            {
                change.Put(FindState.Waiting, unit, waiting with { WeeksLeft = waiting.WeeksLeft - 1 });
                continue;
            }
            change.Drop(FindState.Waiting, unit);
            change.Leave(unit, waiting.IsTurnedAway ? Departure.TurnedAway : Departure.TiredOfWaiting);
            change.Tell(waiting.IsTurnedAway ? new UnitTurnedAway(unit) : new UnitTiredOfWaiting(unit));
        }
    }

    private static Refusal? WhyNot(Reading reading, Id<Unit> unit, Standing standing) => reading.WaitingOf(unit) is null || reading.Unit(unit).MadeAs != standing ? DoesntWait(unit) : null;

    private static Refusal DoesntWait(Id<Unit> unit) => Refusal.Because("finds/doesnt-wait", ("who", new Somebody(unit)));

    private static Seq<Id<Unit>> TakeIn(Change change, Id<Unit> unit, Standing standing, Arrival from)
    {
        Seq<Id<Unit>> broughtBy = change.Now.WaitingOf(unit)!.BroughtBy;
        change.Drop(FindState.Waiting, unit);
        change.Join(unit, standing, from);
        return broughtBy;
    }

    private static Refusal? WhyNotMark(Reading reading, Seq<Id<Unit>> units, bool isTurnedAway)
    {
        if (units.Count == 0) return Refusal.Because("finds/none-picked");
        foreach (Id<Unit> unit in units)
            if (reading.WaitingOf(unit) is not { } waiting || waiting.IsTurnedAway != isTurnedAway) return DoesntWait(unit);
        return null;
    }

    private static void Mark(Change change, Seq<Id<Unit>> units, bool isTurnedAway)
    {
        foreach (Id<Unit> unit in units) change.Put(FindState.Waiting, unit, change.Now.WaitingOf(unit)! with { IsTurnedAway = isTurnedAway });
    }
}
