using Misfits.Asks;
using Misfits.Calendar;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>Everybody who comes, changes or leaves does it here, so the list of those who are here is always right. Nobody is deleted for leaving.</summary>
public static class ComingAndGoing
{
    /// <summary>Somebody made before is met and taken in.</summary>
    public static void Join(this Change change, Id<Unit> unit, Standing standing, Arrival from)
    {
        Must(change, unit, Standing.Unmet);
        int week = change.Now.Week();
        // What the AI didn't write by now comes too late: the player sees them.
        change.CloseRequestsOf(new OneUnit(unit));
        Put(change, change.Now.Unit(unit) with { Standing = standing, Joined = week, StandingSince = week, Disposition = Bears(change.Now, unit, standing) });
        change.Tell(new UnitJoined(unit, standing, from));
    }

    /// <summary>A captive becomes a thrall or a merc, a thrall a captive again. All else of them stays.</summary>
    public static void ChangeStanding(this Change change, Id<Unit> unit, Standing standing)
    {
        Standing was = Must(change, unit, Standing.Merc, Standing.Captive, Standing.Thrall);
        if (was == standing) throw new InvalidOperationException($"{unit} is a {standing} already.");
        Put(change, change.Now.Unit(unit) with { Standing = standing, StandingSince = change.Now.Week(), Disposition = Bears(change.Now, unit, standing) });
        if (standing != Standing.Thrall) change.ForgetHowTheySpoke(unit);
        change.Tell(new StandingChanged(unit, was, standing));
    }

    /// <summary>They are gone at once. Whoever was never one of us goes without a word.</summary>
    public static void Leave(this Change change, Id<Unit> unit, Departure by)
    {
        Standing was = Must(change, unit, Standing.Unmet, Standing.Merc, Standing.Captive, Standing.Thrall, Standing.Retired);
        Go(change, unit, Standing.Gone, by);
        if (was != Standing.Unmet) change.Tell(new UnitLeft(unit, was, by));
    }

    /// <summary>At the end of the week, not before: until then bed, job and relic are theirs.</summary>
    public static void SetLeaving(this Change change, Id<Unit> unit, Departure by)
    {
        Must(change, unit, Standing.Merc, Standing.Captive, Standing.Thrall);
        if (change.Now.LeavesBy(unit) is { } already) throw new InvalidOperationException($"{unit} leaves already: {already}.");
        change.Put(UnitState.Leaving, unit, new(by));
        change.Tell(new LeavingSet(unit, by));
    }

    /// <summary>Whoever retired is a merc again from the coming week on, just as they were.</summary>
    public static void Return(this Change change, Id<Unit> unit)
    {
        Must(change, unit, Standing.Retired);
        Unit who = change.Now.Unit(unit);
        int week = change.Now.Week();
        Put(change, who with { Standing = Standing.Merc, BackSince = week + 1, WeeksAway = who.WeeksAway + week - who.LeftIn!.Value, LeftIn = null, LeftBy = null });
        change.Tell(new UnitJoined(unit, Standing.Merc, Arrival.Retirement));
    }

    /// <summary>Takes out everything about people to whom nothing leads any more. Their names stay used.</summary>
    public static void Forget(this Change change, IEnumerable<Id<Unit>> units)
    {
        foreach (Id<Unit> unit in units)
        {
            Must(change, unit, Standing.Gone);
            change.Drop(UnitState.Units, unit);
            change.Drop(UnitState.Skills, unit);
            change.Drop(UnitState.Attacks, unit);
            change.Drop(UnitState.Words, unit);
            change.Drop(UnitState.Drawn, unit);
            change.Tell(new UnitForgotten(unit));
        }
    }

    internal static void TakeLeavingBack(this Change change, Id<Unit> unit)
    {
        Departure by = change.Now.LeavesBy(unit)!.Value;
        change.Drop(UnitState.Leaving, unit);
        change.Tell(new LeavingTakenBack(unit, by));
    }

    internal static void AllLeave(Change change)
    {
        foreach ((Id<Unit> unit, Leaving leaving) in change.Now.Of(UnitState.Leaving.Table))
        {
            if (leaving.By == Departure.BackToPens)
            {
                change.Drop(UnitState.Leaving, unit);
                change.ChangeStanding(unit, Standing.Captive);
                continue;
            }
            Standing was = change.Now.Unit(unit).Standing;
            Go(change, unit, leaving.By == Departure.Retired ? Standing.Retired : Standing.Gone, leaving.By);
            change.Tell(new UnitLeft(unit, was, leaving.By));
        }
    }

    // Whoever leaves for good after retiring left when they retired: the weeks after that were none with us.
    private static void Go(Change change, Id<Unit> unit, Standing where, Departure by)
    {
        Unit who = change.Now.Unit(unit);
        Put(change, who with { Standing = where, LeftIn = who.LeftIn ?? change.Now.Week(), LeftBy = by });
        change.Drop(UnitState.Leaving, unit);
        if (where == Standing.Retired) return;
        // Their page still tells of them, but no figure of theirs moves, and nobody asks after their wounds.
        change.Drop(UnitState.Carried, unit);
        change.Drop(UnitState.Sounds, unit);
        change.Drop(UnitState.Seen, unit);
        change.CloseRequestsOf(new OneUnit(unit));
        change.KeepOnlyThePortrait(unit);
        foreach (Injury wound in change.Now.WoundsOf(unit)) change.Drop(UnitState.Injuries, wound.Id);
    }

    private static void Put(Change change, Unit who)
    {
        change.Put(UnitState.Units, who.Id, who);
        (Seq<Id<Unit>> here, bool isHere) = (change.Now.Here(), Residence.IsHere(who.Standing));
        if (here.Contains(who.Id) != isHere) change.Set(UnitState.Residents, new((isHere ? here.Append(who.Id).Order() : here.Where(one => one != who.Id)).ToSeq()));
    }

    private static Key<Disposition>? Bears(Reading reading, Id<Unit> unit, Standing standing) => standing == Standing.Thrall ? reading.Def(reading.Unit(unit).Archetypes[0]).Disposition : null;

    private static Standing Must(Change change, Id<Unit> unit, params ReadOnlySpan<Standing> be) =>
        change.Now.Unit(unit).Standing is var standing && be.Contains(standing) ? standing : throw new InvalidOperationException($"{unit} is {standing}.");
}
