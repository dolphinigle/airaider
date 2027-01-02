using Misfits.Core;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Prestige;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Week;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>What the one number of a building is of.</summary>
public enum PlateKind
{
    /// <summary>What its goods gain or lose this week, all together.</summary>
    Goods,
    Prestige,
    Spirits,
    Control,
    /// <summary>What its people put out, in its own measure.</summary>
    Output,
}

/// <param name="IsShort">It is not enough: the building lies on red.</param>
public sealed record PlateNumber(PlateKind Kind, Amount HowMuch, bool IsShort);

/// <summary>A place at a building.</summary>
/// <param name="Job">Which of the building's jobs. None: somebody who teaches a lesson here, and has no place of their own.</param>
/// <param name="Who">None: it is free.</param>
/// <param name="Level">What they work at in the skill of the job. None: a sickbed.</param>
/// <param name="Skill">What the job asks for.</param>
/// <param name="Work">What they get done of it in a week.</param>
public sealed record SeatView(string? Job, bool IsBed, PersonView? Who, Amount? Level, bool IsAway, Named<Skill>? Skill = null, Amount? Work = null, TreatmentView? Treatment = null);

/// <summary>What heals in a bed as the week ends.</summary>
/// <param name="Others">So many wounds are left then.</param>
public sealed record TreatmentView(Line Wound, Amount Fee, int Others);

/// <summary>A building where one can work, and who does.</summary>
/// <param name="Where">Its room.</param>
/// <param name="Number">None: nothing of it can be counted.</param>
/// <param name="IsAuto">It chooses by itself what it makes (4149).</param>
public sealed record BuildingPlateView(Key<BuildingKind> Building, Spot Where, Line Name, int Tier, PlateNumber? Number, bool IsAuto, Seq<SeatView> Seats);

/// <summary>How a building comes to what it puts out, in one line: the work of its people, times its Effectiveness.</summary>
/// <param name="Skill">What its first job asks for. None: nobody works there.</param>
public sealed record WorkSumView(Named<Skill>? Skill, Amount Work, Share Effectiveness, Amount Output);

/// <summary>What a building says to somebody who is held over it.</summary>
/// <param name="Does">Sent when they are let go here. None: it doesn't take them, or it is where they are.</param>
/// <param name="Gain">What the building puts out more then.</param>
/// <param name="Skill">What they would work with; where it doesn't take them, what they lack for it.</param>
/// <param name="Out">Who makes room for them.</param>
/// <param name="OutGoes">Where that one works then. None: nowhere.</param>
/// <param name="WhyNot">Why it doesn't take them.</param>
public sealed record PlaceView(Key<BuildingKind> Building, Command? Does, Amount Gain, Key<Skill>? Skill, Id<Unit>? Out, Key<BuildingKind>? OutGoes, Line? WhyNot);

/// <summary>Somebody who could take a place.</summary>
/// <param name="Level">At its skill. None: it asks for none.</param>
/// <param name="Skill">That of the job, and how far its stars carry it. None: it asks for none, or they haven't learned it.</param>
/// <param name="Does">Gives it to them.</param>
/// <param name="WorksAt">Where they work now.</param>
public sealed record CandidateView(PersonView Who, Amount? Level, SkillView? Skill, int? Cap, Command Does, Line? WorksAt);

/// <summary>Jobs as they are seen over the fort and beside it, and moving somebody from one to another.</summary>
public static class JobsShown
{
    private static readonly Derived<(Key<BuildingKind> Building, bool _), Seq<SeatView>> Seats = new("places of a building", (reading, of) => reading.Def(of.Building).Jobs.SelectMany(job =>
    {
        Seat seat = new(of.Building, job.Name);
        return reading.Sitting(seat).Select(unit => job.Skill is { } skill
                ? new SeatView(job.Name, IsBed: false, reading.PersonView(unit), reading.WorkingLevel(unit, skill).Total, reading.IsAway(unit), new(skill, reading.NameOf(skill)), reading.WorkIn(unit, of.Building, skill).Total)
                : new SeatView(job.Name, IsBed: true, reading.PersonView(unit), null, reading.IsAway(unit), Treatment: Treatment(reading, unit)))
            .Concat(Enumerable.Repeat(new SeatView(job.Name, !job.IsWork, null, null, IsAway: false), Math.Max(0, reading.FreeSeats(seat))));
    }).Concat(reading.Workers(of.Building).Where(unit => reading.DutyOf(unit)?.Teaches is not null).Select(teacher => new SeatView(null, IsBed: false, reading.PersonView(teacher), null, IsAway: false))).ToSeq());

    private static TreatmentView? Treatment(Reading reading, Id<Unit> unit) => reading.WorstWoundOf(unit) is { } wound ? new(Wounds.NameOf(wound), reading.FeeOf(wound.Star), reading.WoundsOf(unit).Count - 1) : null;

    /// <param name="coming">What the week will bring; until it is there, goods stand still.</param>
    public static Seq<BuildingPlateView> JobPlates(this Reading reading, Forecast? coming)
    {
        Dictionary<Holding, Amount> after = coming?.Stock.ToDictionary(one => one.What, one => one.After) ?? [];
        return reading.Buildings().Where(building => reading.Def(building.Kind).Jobs.Count > 0).Select(building => new BuildingPlateView(
            building.Kind, reading.RoomsOf(building.Kind)[0], reading.BuildingName(building.Kind), building.Tier, NumberOf(reading, building.Kind, after), reading.PaintingOf(building.Kind).IsAuto, reading.Get(Seats, (building.Kind, false)))).ToSeq();
    }

    /// <summary>What a building says to them. It is the command itself, tried on the side, so it can't promise what doesn't come.</summary>
    /// <param name="onto">They are held over this worker of it: the two change places, if both can.</param>
    /// <param name="only">This job of it and no other.</param>
    public static PlaceView PlaceFor(this Reading reading, Id<Unit> unit, Key<BuildingKind> building, Id<Unit>? onto = null, string? only = null)
    {
        // A place that must be bought first is none yet.
        Seq<Job> jobs = reading.Def(building).Jobs.Where(job => (only is null || job.Name == only) && reading.Seats(building, job) > 0).ToSeq();
        PlaceView stays = new(building, null, Amount.Zero, null, null, null, null);
        if (jobs.Count == 0) return stays with { WhyNot = Line.Of("fort-page/hand/no-jobs") };
        Seat? now = reading.SeatOf(unit);
        if (now?.Building == building && (onto is null || onto == unit)) return stays;
        Line? whyNot = null;
        Key<Skill>? lacks = null;
        PlaceView? best = null;
        foreach (Job job in jobs)
        {
            Seat seat = new(building, job.Name);
            if (reading.WhyCantWork(unit, seat) is { } no)
            {
                if (!job.IsWork || whyNot is not null) continue;
                whyNot = no.Why;
                lacks = job.Skill is { } skill && !reading.SkillsOf(unit).ContainsKey(skill) ? skill : null;
                continue;
            }
            if (WayInto(reading, unit, seat, onto) is not { } give) continue;
            Tried<(Amount Output, Key<BuildingKind>? OutGoes)> tried = reading.If(give, after => (OutputOf(after.Now, building), give.InPlaceOf is { } left ? after.Now.SeatOf(left)?.Building : null));
            if (tried.Refused is { } refused)
            {
                whyNot ??= refused.Why;
                continue;
            }
            PlaceView place = stays with { Does = give, Gain = tried.Found.Output - OutputOf(reading, building), Skill = job.Skill, Out = give.InPlaceOf, OutGoes = tried.Found.OutGoes };
            if (best is null || place.Gain > best.Gain) best = place;
        }
        return best ?? stays with { Skill = lacks, WhyNot = whyNot ?? Line.Of("fort-page/hand/all-away") };
    }

    /// <summary>None: the building doesn't stand.</summary>
    public static WorkSumView? WorkSum(this Reading reading, Key<BuildingKind> building) => reading.TurnOf(building) is not { } turn ? null
        : new(reading.Def(building).Jobs.FirstOrDefault(job => job.IsWork)?.Skill is { } skill ? new(skill, reading.NameOf(skill)) : null, turn.Work, turn.Effectiveness.Total, turn.Output);

    /// <summary>
    /// Everybody who could work there and doesn't: who has no job first, and who gets most done there before the others. Nobody is tried out for it, as <see cref="PlaceFor"/>
    /// does: that takes some thousandths of a second each, and here it is about the whole company at once.
    /// </summary>
    public static Seq<Id<Unit>> WhoCouldWork(this Reading reading, Key<BuildingKind> building) => reading.Roster().Where(person => reading.WhyNotHeld(person.Unit) is null)
        .Select(person => (person, Way: BestWay(reading, person.Unit, building))).Where(one => one.Way is not null)
        .OrderByDescending(one => one.person.IsIdle).ThenByDescending(one => one.Way!.Value.Work).Select(one => one.person.Unit).ToSeq();

    /// <summary>
    /// Who could take one place, who gets most done there first. In a bed of the Infirmary only the hurt lie, and they come from wherever they are. What the building
    /// gains by one of them, <see cref="PlaceFor"/> says; it is asked only for who is seen.
    /// </summary>
    /// <param name="inPlaceOf">Who has it now.</param>
    public static Seq<CandidateView> Candidates(this Reading reading, Key<BuildingKind> building, string job, Id<Unit>? inPlaceOf)
    {
        Seat seat = new(building, job);
        Job asks = reading.JobOf(seat)!;
        return reading.Roster().Where(person => reading.SeatOf(person.Unit) != seat && (asks.IsWork ? reading.WhyNotHeld(person.Unit) is null : !reading.IsAway(person.Unit)))
            .Select(person => (person, Way: BestWay(reading, person.Unit, building, inPlaceOf, ontoGoes: true, job))).Where(one => one.Way is not null)
            .Select(one => (one.person, one.Way, Skill: one.person.Skills.FirstOrDefault(own => own.Skill == asks.Skill)))
            // As people look for somebody (point 1436): the level first, then how far it can go, then what it comes to here.
            .OrderByDescending(one => one.Skill?.Own ?? 0).ThenByDescending(one => one.Skill?.Star.Halves ?? 0).ThenByDescending(one => one.Way!.Value.Work).ThenBy(one => one.person.Unit)
            .Select(one => new CandidateView(one.person, asks.Skill is { } skill ? reading.WorkingLevel(one.person.Unit, skill).Total : null, one.Skill, one.Skill is { } own && reading.CapOf(own.Star) is var cap && cap < int.MaxValue ? cap : null, one.Way!.Value.Does, one.person.Place is { } place ? reading.BuildingName(place) : null)).ToSeq();
    }

    /// <summary>What takes their job away. Null: they have none.</summary>
    public static Command? ToNoJob(this Reading reading, Id<Unit> unit) => reading.SeatOf(unit) is null ? null : new TakeOffJob(unit);

    /// <summary>Why they can't be moved about now: they are away, or in bed.</summary>
    public static Line? WhyNotHeld(this Reading reading, Id<Unit> unit) =>
        reading.WhyOnTheRun(unit)?.Why ?? (reading.IsAway(unit) ? Line.Of("fort-page/hand/away") : reading.IsPatient(unit) || reading.IsLaidUp(unit) ? Line.Of("fort-page/hand/healing") : null);

    /// <summary>The place in a building where they get most done, and how much that is. None: it has none for them, or they are there.</summary>
    private static (GiveJob Does, Amount Work)? BestWay(Reading reading, Id<Unit> unit, Key<BuildingKind> building, Id<Unit>? onto = null, bool ontoGoes = false, string? only = null)
    {
        if (reading.SeatOf(unit)?.Building == building && (onto is null || onto == unit)) return null;
        (GiveJob Does, Amount Work)? best = null;
        foreach (Job job in reading.Def(building).Jobs.Where(job => (only is null || job.Name == only) && reading.Seats(building, job) > 0))
        {
            Seat seat = new(building, job.Name);
            if (reading.WhyCantWork(unit, seat) is not null || WayInto(reading, unit, seat, onto, ontoGoes) is not { } give) continue;
            Amount work = job.Skill is { } skill ? reading.WorkIn(unit, building, skill).Total : Amount.Zero;
            if (best is null || work > best.Value.Work) best = (give, work);
        }
        return best;
    }

    private static GiveJob? WayInto(Reading reading, Id<Unit> unit, Seat seat, Id<Unit>? onto, bool ontoGoes = false) =>
        reading.SeatOf(unit) == seat || WhoMakesRoom(reading, unit, seat, onto, ontoGoes) is not (true, var other) ? null : new(unit, seat) { InPlaceOf = other };

    /// <summary>
    /// A free place goes before pushing somebody out; else whoever does least goes. On a worker who can take the other's place, the two change. Whoever was
    /// picked goes themselves or nobody does, also while they are on a quest (point 4769).
    /// </summary>
    /// <param name="ontoGoes">It was asked who comes in their place, so they go though another place is free.</param>
    /// <returns>That nobody can come, where everybody is away.</returns>
    private static (bool CanCome, Id<Unit>? Other) WhoMakesRoom(Reading reading, Id<Unit> unit, Seat seat, Id<Unit>? onto, bool ontoGoes)
    {
        bool isFree = reading.FreeSeats(seat) > 0;
        if (onto is { } under && reading.SeatOf(under) == seat && (ontoGoes || !isFree || reading.SeatOf(unit) is { } old && reading.WhyCantWork(under, old) is null)) return (true, under);
        if (isFree) return (true, null);
        if (reading.JobOf(seat)!.Skill is not { } skill) return (false, null);
        Seq<Id<Unit>> there = reading.Sitting(seat).Where(one => !reading.IsAway(one)).OrderBy(one => reading.WorkOf(one, seat.Building, skill)).ToSeq();
        return there.Count == 0 ? (false, null) : (true, there[0]);
    }

    private static Amount OutputOf(Reading reading, Key<BuildingKind> building) => reading.TurnOf(building)?.Output ?? Amount.Zero;

    private static PlateNumber? NumberOf(Reading reading, Key<BuildingKind> building, Dictionary<Holding, Amount> after)
    {
        BuildingGroup group = reading.Def(building).Group;
        if (group is BuildingGroup.Gatherers or BuildingGroup.Workshops)
        {
            Amount net = reading.Unlocked(building).Select(recipe => recipe.Makes).Distinct().Aggregate(Amount.Zero, (all, what) => all + after.GetValueOrDefault(what, reading.Held(what)) - reading.Held(what));
            return new(PlateKind.Goods, net, net < Amount.Zero);
        }
        PlateKind kind = group switch { BuildingGroup.Prestige => PlateKind.Prestige, BuildingGroup.Morale => PlateKind.Spirits, _ when reading.Def(building).Can.Any(can => can is GivesControl) => PlateKind.Control, _ => PlateKind.Output };
        Amount output = OutputOf(reading, building);
        // In the unit of its sign.
        Amount gives = kind switch
        {
            PlateKind.Prestige => reading.PrestigeOf(building, output),
            PlateKind.Control => reading.ControlOf(output),
            PlateKind.Spirits when reading.Def(building).Can.OfType<Serves>().FirstOrDefault() is { } serves => reading.StaffPoints(serves.Need),
            _ => output,
        };
        return new(kind, gives, kind == PlateKind.Control && reading.Thralls().Count > 0 && reading.Control() < reading.Defiance());
    }
}
