using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Work;

public sealed record HasJob(Role<Id<Unit>> Who) : Condition;

/// <summary>They lie in a bed of the Infirmary.</summary>
public sealed record IsPatient(Role<Id<Unit>> Who) : Condition;

/// <summary>They could do something, and have nothing to do.</summary>
public sealed record IsWithoutJob(Role<Id<Unit>> Who) : Condition;

public sealed record WorksIn(Role<Id<Unit>> Who, Key<BuildingKind> Building) : Condition;

/// <summary>In so many of these somebody has work.</summary>
public sealed record SomebodyWorksIn(Seq<Key<BuildingKind>> Of) : Condition
{
    public int AtLeast { get; init; } = 1;
}

/// <summary>A building needs a skill that nobody here has.</summary>
public sealed record SkillIsMissing : Condition;

/// <summary>They could do some work there, whether or not a seat is free and whether or not they are hurt.</summary>
public sealed record MayWorkIn(Role<Id<Unit>> Who, Key<BuildingKind> Building) : Condition;

/// <summary>Who has which job. A job stays theirs until they are taken off it, however long they are away.</summary>
public static class Seating
{
    private static readonly Index<Seat, (Id<Unit> Unit, Seat Seat)> BySeat = new("units by seat", reading => reading.Of(WorkState.Seats.Table).Select(row => (row.Key, row.Value)), row => row.Seat);

    public static Seat? SeatOf(this Reading reading, Id<Unit> unit) => reading.Row(WorkState.Seats.Table, unit);

    /// <summary>Who has this job, away or not.</summary>
    public static Seq<Id<Unit>> Sitting(this Reading reading, Seat seat) => reading.At(BySeat, seat).Select(row => row.Unit).ToSeq();

    public static int FreeSeats(this Reading reading, Seat seat) => reading.JobOf(seat) is { } job ? reading.Seats(seat.Building, job) - reading.Sitting(seat).Count : 0;

    /// <summary>Who does the work of a building this week: whoever has a job there and is not away, and whoever teaches there.</summary>
    public static Seq<Id<Unit>> Workers(this Reading reading, Key<BuildingKind> building) => reading.Def(building).Jobs.Where(job => job.IsWork)
        .SelectMany(job => reading.Sitting(new(building, job.Name)).Where(unit => !reading.IsAway(unit)))
        .Concat(reading.TeachersIn(building))
        .ToSeq();

    /// <summary>The building in which they work this week, at their job or as a teacher.</summary>
    public static Key<BuildingKind>? WorkplaceOf(this Reading reading, Id<Unit> unit) => reading.DutyOf(unit)?.Teaches is { } teaches ? teaches.Building
        : !reading.IsAway(unit) && reading.SeatOf(unit) is { } seat && reading.JobOf(seat)!.IsWork ? seat.Building : null;

    /// <summary>Why they can't do this job, whether or not a seat is free.</summary>
    public static Refusal? WhyCantWork(this Reading reading, Id<Unit> unit, Seat seat)
    {
        if (reading.WhyNotHere(unit) is { } gone) return gone;
        if (reading.Standing(seat.Building) is null) return Refusal.Because("fort/not-built");
        if (reading.JobOf(seat) is not { } job) return Refusal.Because("work/no-such-job");
        if (reading.WhyOnTheRun(unit) is { } away) return away;
        if (reading.WhyUnfit(unit, job) is { } unfit) return unfit;
        if (job.IsWork) return reading.IsLaidUp(unit) ? Refusal.Because("work/laid-up", ("who", new Somebody(unit))) : null;
        return reading.WoundsOf(unit).Count == 0 ? Refusal.Because("work/not-hurt", ("who", new Somebody(unit))) : null;
    }

    /// <summary>They lie in a sickbed.</summary>
    public static bool IsPatient(this Reading reading, Id<Unit> unit) => reading.SeatOf(unit) is { } seat && !reading.JobOf(seat)!.IsWork;

    /// <summary>Mercs and thralls who could do something and have nothing to do.</summary>
    public static Seq<Id<Unit>> WithoutJob(this Reading reading) => reading.Here().Where(unit => IsIdle(reading, unit)).ToSeq();

    /// <summary>The skill nobody has for the work of this building, also before it is built. Nothing, when somebody could do it, busy or not, or nobody can work there yet.</summary>
    public static Key<Skill>? MissingSkill(this Reading reading, Key<BuildingKind> building) => reading.Def(building).Jobs
        .Where(job => job.IsWork && reading.SeatsNowOrAtFirst(building, job) > 0 && !reading.IsEverybodys(job) && !reading.Here().Any(unit => reading.WhyUnfit(unit, job) is null))
        .Select(job => job.Skill).FirstOrDefault();

    internal static void Add(Registry to)
    {
        to.Command<GiveJob>(WhyNotGive, Give);
        to.Command<TakeOffJob>(
            (reading, take) => reading.SeatOf(take.Unit) is null ? Refusal.Because("work/no-job", ("who", new Somebody(take.Unit)))
                : reading.WhyOnTheRun(take.Unit),
            (change, take) => change.LeaveJob(take.Unit));
        to.Offer<Id<Unit>>((reading, unit) =>
        [
            .. from building in reading.Buildings()
               from job in reading.Def(building.Kind).Jobs
               let seat = new Seat(building.Kind, job.Name)
               where reading.FreeSeats(seat) > 0 && reading.SeatOf(unit) != seat && reading.WhyCantWork(unit, seat) is null
               select new GiveJob(unit, seat),
            .. reading.SeatOf(unit) is null ? Array.Empty<Command>() : [new TakeOffJob(unit)],
        ]);
        to.Hear<StandingChanged>((change, changed) => LeaveIfUnfit(change, changed.Unit));
        to.Hear<SkillForgotten>((change, forgotten) => LeaveIfUnfit(change, forgotten.Unit));
        to.Hear<UnitLeft>((change, left) =>
        {
            if (change.Now.SeatOf(left.Unit) is not null) change.LeaveJob(left.Unit);
        });
        to.Hear<LaidUp>((change, laid) => change.LieDown(laid.Unit));
        to.Hear<Healed>((change, healed) =>
        {
            if (change.Now.WoundsOf(healed.Unit).Count == 0 && change.Now.SeatOf(healed.Unit) is { } seat && !change.Now.JobOf(seat)!.IsWork) change.LeaveJob(healed.Unit);
        });
        to.Condition<IsPatient>((reading, asked, cast) => reading.IsPatient(cast.Who(asked.Who)));
        to.Condition<IsWithoutJob>((reading, asked, cast) => IsIdle(reading, cast.Who(asked.Who)));
        to.Condition<HasJob>((reading, asked, cast) => reading.SeatOf(cast.Who(asked.Who)) is not null);
        to.Condition<MayWorkIn>((reading, asked, cast) => reading.MayWorkIn(cast.Who(asked.Who), reading.Def(asked.Building)));
        to.Condition<SomebodyWorksIn>((reading, asked, _) => asked.Of.Count(building => reading.Workers(building).Count > 0) >= asked.AtLeast);
        to.Condition<SkillIsMissing>((reading, _, _) => reading.Buildings().Any(building => reading.MissingSkill(building.Kind) is not null));
        to.Condition<WorksIn>((reading, asked, cast) => reading.SeatOf(cast.Who(asked.Who))?.Building == asked.Building);
    }

    private static bool MayWorkIn(this Reading reading, Id<Unit> unit, BuildingKind building) =>
        building.Jobs.Any(job => job.IsWork && reading.WhyUnfit(unit, job) is null) || reading.IsOfTheCompany(unit) && building.Can.Any(ability => ability.HasWorkForAnybody);

    /// <summary>They aren't any more what their job asks for.</summary>
    private static void LeaveIfUnfit(Change change, Id<Unit> unit)
    {
        if (change.Now.SeatOf(unit) is { } seat && change.Now.WhyUnfit(unit, change.Now.JobOf(seat)!) is not null) change.LeaveJob(unit);
    }

    public static Job? JobOf(this Reading reading, Seat seat) => reading.Def(seat.Building).Jobs.FirstOrDefault(job => job.Name == seat.Job);

    private static Refusal? WhyNotGive(Reading reading, GiveJob give)
    {
        if (reading.WhyCantWork(give.Unit, give.Seat) is { } no) return no;
        if (reading.SeatOf(give.Unit) == give.Seat) return Refusal.Because("work/has-it-already", ("who", new Somebody(give.Unit)));
        if (give.InPlaceOf is not { } other) return reading.FreeSeats(give.Seat) > 0 ? null : Refusal.Because("work/no-free-seat");
        if (reading.SeatOf(other) != give.Seat) return Refusal.Because("work/not-their-seat", ("who", new Somebody(other)));
        return reading.WhyOnTheRun(other);
    }

    private static void Give(Change change, GiveJob give)
    {
        Seat? before = change.Now.SeatOf(give.Unit);
        if (before is not null) change.LeaveJob(give.Unit);
        if (give.InPlaceOf is { } other)
        {
            change.LeaveJob(other);
            if (before is not null && change.Now.WhyCantWork(other, before) is null) Sit(change, other, before);
        }
        Sit(change, give.Unit, give.Seat);
    }

    /// <summary>Whoever can't work any more leaves the job, and takes a sickbed if there is one.</summary>
    private static void LieDown(this Change change, Id<Unit> unit)
    {
        if (change.Now.SeatOf(unit) is { } seat)
        {
            if (!change.Now.JobOf(seat)!.IsWork) return;
            change.LeaveJob(unit);
        }
        Seat? bed = (from building in change.Now.Buildings()
                     from job in change.Now.Def(building.Kind).Jobs
                     where !job.IsWork
                     select new Seat(building.Kind, job.Name)).FirstOrDefault(free => change.Now.FreeSeats(free) > 0);
        if (bed is not null) Sit(change, unit, bed);
    }

    private static void Sit(Change change, Id<Unit> unit, Seat seat)
    {
        change.Put(WorkState.Seats, unit, seat);
        change.Tell(new JobGiven(unit, seat));
    }

    private static void LeaveJob(this Change change, Id<Unit> unit)
    {
        Seat seat = change.Now.SeatOf(unit)!;
        change.Drop(WorkState.Seats, unit);
        change.Tell(new JobLeft(unit, seat));
    }

    /// <summary>For what they are and can do, not for what they are doing now.</summary>
    private static Refusal? WhyUnfit(this Reading reading, Id<Unit> unit, Job job) => reading.Unit(unit).Standing switch
    {
        Standing.Captive => Refusal.Because("work/captives-dont-work"),
        Standing.Thrall when job.OnlyMercs => Refusal.Because("work/mercs-only"),
        _ when job.Skill is { } skill && !reading.IsEverybodys(job) && !reading.SkillsOf(unit).ContainsKey(skill) => Refusal.Because("work/lacks-skill", ("who", new Somebody(unit)), ("skill", reading.NameOf(skill))),
        _ => null,
    };

    /// <summary>It asks for no skill, or for one that everybody has.</summary>
    private static bool IsEverybodys(this Reading reading, Job job) => job.AlsoUnskilled || job.Skill is not { } skill || reading.Def(skill).Group == SkillGroup.Common;

    private static bool IsIdle(Reading reading, Id<Unit> unit) => reading.IsOfTheCompany(unit) && reading.SeatOf(unit) is null && !reading.IsAway(unit) && !reading.IsLaidUp(unit);
}
