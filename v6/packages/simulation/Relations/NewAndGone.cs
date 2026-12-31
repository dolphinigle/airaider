using Misfits.Calendar;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relations;

/// <summary>Who comes finds out what they think of everybody; who goes is missed, or not.</summary>
internal static class NewAndGone
{
    public static void Add(Registry to)
    {
        to.Hear<UnitJoined>((change, joined) =>
        {
            if (joined.From == Arrival.Retirement) GoOn(change, joined.Unit);
            else if (joined.From is Arrival.Hired or Arrival.Captured) change.Unseen(unseen => FindingKin.Roll(unseen, joined.Unit));
            if (joined.As != Standing.Captive) MeetEverybody(change, joined.Unit);
        });
        to.Hear<StandingChanged>((change, changed) =>
        {
            if (changed.To == Standing.Captive) Go(change, changed.Unit);
            else if (changed.From == Standing.Captive) MeetEverybody(change, changed.Unit);
        });
        to.Hear<UnitLeft>((change, left) =>
        {
            if (left.By == Departure.Retired) StandStill(change, left.Unit);
            else Go(change, left.Unit);
        });
    }

    /// <summary>A first impression is no news.</summary>
    private static void MeetEverybody(Change change, Id<Unit> unit)
    {
        foreach (Id<Unit> other in change.Now.Company())
        {
            if (other == unit || change.Now.PairAt(unit, other) is { IsTie: true }) continue;
            Status status = change.Now.The<RelationNumbers>().StatusAt(change.Now.OpinionOf(unit, other), Status.None);
            if (status != Status.None) change.PutPair(unit, other, change.Now.PairAt(unit, other) with { Status = status });
        }
    }

    private static void Go(Change change, Id<Unit> unit)
    {
        OnTheirMinds.Miss(change, unit);
        foreach (Side side in change.Now.EverySideOf(unit)) change.PutPair(unit, side.Other, Pair.Strangers);
    }

    private static void StandStill(Change change, Id<Unit> unit)
    {
        OnTheirMinds.Miss(change, unit);
        foreach (Side side in change.Now.SidesOf(unit)) change.PutPair(unit, side.Other, side.Pair with { StillSince = change.Now.Week() });
    }

    /// <summary>With everybody who is here: as if the weeks between had not been.</summary>
    private static void GoOn(Change change, Id<Unit> unit)
    {
        foreach (Side side in change.Now.EverySideOf(unit))
        {
            if (side.Pair.StillSince is not { } since || !change.Now.IsOfTheCompany(side.Other)) continue;
            int weeks = change.Now.Week() - since;
            change.PutPair(unit, side.Other, side.Pair with
            {
                StillSince = null,
                Meetings = side.Pair.Meetings.Select(meeting => meeting with { Week = meeting.Week + weeks }).ToSeq(),
                Romance = side.Pair.Romance is { } romance ? romance with { Since = romance.Since + weeks, WeddingIn = romance.WeddingIn + weeks } : null,
            });
        }
    }
}
