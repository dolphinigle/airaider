using Misfits.Core;
using Misfits.Fort;
using Misfits.Needs;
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
/// <param name="WorksAt">Where they work now.</param>
public sealed record CandidateView(PersonView Who, Amount? Level, PlaceView Place, Line? WorksAt);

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
            if (seat == now || WhoMakesRoom(reading, unit, seat, onto) is not (true, var other)) continue;
            GiveJob give = new(unit, seat) { InPlaceOf = other };
            Tried<(Amount Output, Key<BuildingKind>? OutGoes)> tried = reading.If(give, after => (OutputOf(after.Now, building), other is { } left ? after.Now.SeatOf(left)?.Building : null));
            if (tried.Refused is { } refused)
            {
                whyNot ??= refused.Why;
                continue;
            }
            PlaceView place = stays with { Does = give, Gain = tried.Found.Output - OutputOf(reading, building), Skill = job.Skill, Out = other, OutGoes = tried.Found.OutGoes };
            if (best is null || place.Gain > best.Gain) best = place;
        }
        return best ?? stays with { Skill = lacks, WhyNot = whyNot ?? Line.Of("fort-page/hand/all-away") };
    }

    /// <summary>None: the building doesn't stand.</summary>
    public static WorkSumView? WorkSum(this Reading reading, Key<BuildingKind> building) => reading.TurnOf(building) is not { } turn ? null
        : new(reading.Def(building).Jobs.FirstOrDefault(job => job.IsWork)?.Skill is { } skill ? new(skill, reading.NameOf(skill)) : null, turn.Work, turn.Effectiveness.Total, turn.Output);

    /// <summary>Everybody who could work there and doesn't: who has no job first, and who adds most before the others.</summary>
    public static Seq<Id<Unit>> WhoCouldWork(this Reading reading, Key<BuildingKind> building) => reading.Roster().Where(person => reading.WhyNotHeld(person.Unit) is null)
        .Select(person => (person, Place: reading.PlaceFor(person.Unit, building))).Where(one => one.Place.Does is not null)
        .OrderByDescending(one => one.person.IsIdle).ThenByDescending(one => one.Place.Gain).Select(one => one.person.Unit).ToSeq();

    /// <summary>Who could take one place, who adds most first. In a bed of the Infirmary only the hurt lie, and they come from wherever they are.</summary>
    /// <param name="inPlaceOf">Who has it now.</param>
    public static Seq<CandidateView> Candidates(this Reading reading, Key<BuildingKind> building, string job, Id<Unit>? inPlaceOf)
    {
        Seat seat = new(building, job);
        Key<Skill>? skill = reading.Def(building).Jobs.First(one => one.Name == job).Skill;
        bool isWork = reading.Def(building).Jobs.First(one => one.Name == job).IsWork;
        return reading.Roster().Where(person => reading.SeatOf(person.Unit) != seat && (isWork ? reading.WhyNotHeld(person.Unit) is null : !reading.IsAway(person.Unit)))
            .Select(person => new CandidateView(person, skill is { } asked ? reading.WorkingLevel(person.Unit, asked).Total : null, reading.PlaceFor(person.Unit, building, inPlaceOf, job), person.Place is { } place ? reading.BuildingName(place) : null))
            .Where(one => one.Place.Does is not null).OrderByDescending(one => one.Place.Gain).ThenBy(one => one.Who.Unit).ToSeq();
    }

    /// <summary>What takes their job away. Null: they have none.</summary>
    public static Command? ToNoJob(this Reading reading, Id<Unit> unit) => reading.SeatOf(unit) is null ? null : new TakeOffJob(unit);

    /// <summary>Why they can't be moved about now: they are away, or in bed.</summary>
    public static Line? WhyNotHeld(this Reading reading, Id<Unit> unit) =>
        reading.WhyOnTheRun(unit)?.Why ?? (reading.IsAway(unit) ? Line.Of("fort-page/hand/away") : reading.IsPatient(unit) || reading.IsLaidUp(unit) ? Line.Of("fort-page/hand/healing") : null);

    /// <summary>A free place goes before pushing somebody out; else whoever does least goes. On a worker who can take the other's place, the two change.</summary>
    /// <returns>That nobody can come, where everybody is away.</returns>
    private static (bool CanCome, Id<Unit>? Other) WhoMakesRoom(Reading reading, Id<Unit> unit, Seat seat, Id<Unit>? onto)
    {
        bool isFree = reading.FreeSeats(seat) > 0;
        if (onto is { } under && reading.SeatOf(under) == seat && !reading.IsAway(under) && (!isFree || reading.SeatOf(unit) is { } old && reading.WhyCantWork(under, old) is null)) return (true, under);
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
        return new(kind, OutputOf(reading, building), kind == PlateKind.Control && reading.Thralls().Count > 0 && reading.Control() < reading.Defiance());
    }
}
