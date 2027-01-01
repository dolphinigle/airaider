using Misfits.Core;
using Misfits.Needs;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Captives;

/// <summary>They were a captive of ours not long ago, and it shows.</summary>
public sealed record IsRecovering(Role<Id<Unit>> Who) : Condition;

/// <param name="Weeks">So many more. Below nothing: so much sooner.</param>
public sealed record MovesRecovery(Role<Id<Unit>> Who, int Weeks) : Effect;

/// <summary>Whoever was just made one of us works less and has less Morale or Terror. It wears off evenly.</summary>
public static class Recovering
{
    /// <summary>Nothing when they have none, or it is over.</summary>
    public static Recovery? RecoveryOf(this Reading reading, Id<Unit> unit) => reading.Row(CaptiveState.Recovery.Table, unit);

    /// <summary>With nothing left they have recovered at once.</summary>
    public static void MoveRecovery(this Change change, Id<Unit> unit, int weeks)
    {
        if (change.Now.RecoveryOf(unit) is not { } was) return;
        Key<MoodKind> mood = MoodOf(change.Now, unit);
        if (was.Left + weeks <= 0) change.EndMood(unit, mood);
        else if (change.Now.MoodsNow(unit).Any(one => one.Kind == mood)) change.MoveMood(unit, mood, weeks);
        // In their last week the mood has gone already, as it weighs on the week after: it comes back with what is added.
        else change.GiveRecoveryMood(unit, mood, was, was.Left + weeks - 1);
        SetLeft(change, unit, was, was.Left + weeks);
    }

    internal static void BeginRecovery(this Change change, Id<Unit> unit, Standing standing, Aftermath after)
    {
        change.Put(CaptiveState.Recovery, unit, new(after.Weeks, after.Weeks, after.WorkLost, after.MoodLost));
        change.GiveRecoveryMood(unit, change.Now.WayTo(standing).Mood, change.Now.RecoveryOf(unit)!, after.Weeks);
    }

    private static void GiveRecoveryMood(this Change change, Id<Unit> unit, Key<MoodKind> mood, Recovery recovery, int weeksLeft)
    {
        change.GiveMood(unit, mood, new Amount(-Rounding.Divide((Int128)recovery.MoodLost.Parts * Amount.Of(100).Hundredths, Share.Whole)), recovery.Weeks);
        if (weeksLeft != recovery.Weeks) change.MoveMood(unit, mood, weeksLeft - recovery.Weeks);
    }

    /// <summary>A week less for each. It stands still for whoever has retired.</summary>
    internal static void GoOn(Change change)
    {
        foreach ((Id<Unit> unit, Recovery recovery) in change.Now.Of(CaptiveState.Recovery.Table))
            if (change.Now.IsHere(unit)) SetLeft(change, unit, recovery, recovery.Left - 1);
    }

    internal static void Add(Registry to)
    {
        to.GivesTo<OneUnit>((reading, stat, whom) => stat == WorkModule.UnitWork && reading.RecoveryOf(whom.Unit) is { } recovery
            ? [new Bonus(Line.Of("captives/recovering", ("weeks", Amount.Of(recovery.Left))), whom) { Times = Share.All - recovery.WorkLostNow }] : []);
        // Their mood went when they retired, and comes back with them.
        to.Hear<UnitJoined>((change, joined) =>
        {
            if (change.Now.RecoveryOf(joined.Unit) is { } recovery) change.GiveRecoveryMood(joined.Unit, MoodOf(change.Now, joined.Unit), recovery, recovery.Left);
        });
        to.Condition<IsRecovering>((reading, asked, cast) => reading.RecoveryOf(cast.Who(asked.Who)) is not null);
        to.Effect<MovesRecovery>((change, move, cast, _) => change.MoveRecovery(cast.Who(move.Who), move.Weeks));
    }

    private static Key<MoodKind> MoodOf(Reading reading, Id<Unit> unit) => reading.WayTo(reading.Unit(unit).Standing).Mood;

    private static void SetLeft(Change change, Id<Unit> unit, Recovery was, int left)
    {
        if (left > 0)
        {
            change.Put(CaptiveState.Recovery, unit, was with { Left = left });
            return;
        }
        change.Drop(CaptiveState.Recovery, unit);
        change.Tell(new Recovered(unit));
    }
}
