using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Work;

/// <param name="Why">Planned holds for everybody picked, whether or not the squad is full.</param>
public sealed record IsAwayFor(Role<Id<Unit>> Who, DutyKind Why) : Condition;

/// <summary>Who is away, and why. The one place that knows, whoever sent them.</summary>
public static class Absence
{
    private static readonly Index<Key<BuildingKind>, (Id<Unit> Unit, Key<BuildingKind> Building)> Teachers = new("teachers by building",
        reading => from row in reading.Of(WorkState.Duties.Table) where row.Value.Teaches is not null select (row.Key, row.Value.Teaches!.Building), row => row.Building);

    /// <summary>Nothing, when they are free for their job.</summary>
    public static Duty? DutyOf(this Reading reading, Id<Unit> unit) => reading.Row(WorkState.Duties.Table, unit);

    public static bool IsAway(this Reading reading, Id<Unit> unit) => reading.DutyOf(unit) is { IsAway: true };

    public static DutyKind? WhyAway(this Reading reading, Id<Unit> unit) => reading.DutyOf(unit) is { IsAway: true } duty ? duty.Kind : null;

    /// <summary>Of whoever escaped and isn't caught yet, nothing can be asked.</summary>
    public static Refusal? WhyOnTheRun(this Reading reading, Id<Unit> unit) => reading.WhyAway(unit) is DutyKind.Escaped ? Refusal.Because("work/on-the-run", ("who", new Somebody(unit))) : null;

    /// <summary>In place of what kept them until now.</summary>
    public static void SetDuty(this Change change, Id<Unit> unit, Duty duty)
    {
        DutyKind? before = change.Now.DutyOf(unit)?.Kind;
        change.Put(WorkState.Duties, unit, duty);
        if (before != duty.Kind) change.Tell(new DutyBegan(unit, duty.Kind));
    }

    public static void EndDuty(this Change change, Id<Unit> unit)
    {
        if (change.Now.DutyOf(unit) is not { } duty) return;
        change.Drop(WorkState.Duties, unit);
        change.Tell(new DutyEnded(unit, duty.Kind));
    }

    internal static Seq<Id<Unit>> TeachersIn(this Reading reading, Key<BuildingKind> building) => reading.At(Teachers, building).Select(row => row.Unit).ToSeq();

    internal static void Add(Registry to)
    {
        to.Hear<UnitLeft>((change, left) => change.EndDuty(left.Unit));
        to.Forbid<Dismiss>((reading, dismiss) => reading.WhyOnTheRun(dismiss.Unit));
        to.Forbid<LetGo>((reading, free) => reading.WhyOnTheRun(free.Unit));
        to.Condition<IsAwayFor>((reading, asked, cast) => reading.DutyOf(cast.Who(asked.Who))?.Kind == asked.Why);
    }

    /// <summary>The week has turned: those whose last week away is over are back.</summary>
    internal static void EndAll(Change change)
    {
        int week = change.Now.Week();
        foreach ((Id<Unit> unit, Duty duty) in change.Now.Of(WorkState.Duties.Table))
            if (duty.Until < week) change.EndDuty(unit);
    }
}
