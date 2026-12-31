using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Work;

/// <summary>Somebody's work in one building.</summary>
public readonly record struct UnitIn(Id<Unit> Unit, Key<BuildingKind> Building);

/// <summary>Somebody at work this week.</summary>
/// <param name="Skill">The one they work with: their job's, or the one they teach.</param>
/// <param name="Level">What they work at in it.</param>
/// <param name="Work">What they get done, before the building does its part.</param>
public sealed record Worker(Id<Unit> Unit, Key<Skill> Skill, Amount Level, Amount Work);

/// <summary>Somebody for a job, and what they would put out there.</summary>
public sealed record Candidate(Id<Unit> Unit, Amount Output);

/// <summary>What people get done in a week, and how well a building uses it.</summary>
public static class Effort
{
    /// <summary>With its reasons: a level above the first adds half of what anybody gets done.</summary>
    public static Sum<Amount> WorkIn(this Reading reading, Id<Unit> unit, Key<BuildingKind> building, Key<Skill> skill)
    {
        Amount work = reading.WorkAt(reading.WorkingLevel(unit, skill).Total), least = reading.The<WorkNumbers>().Least;
        return reading.Raise(WorkModule.UnitWork, new(unit, building), work > least ? work : least);
    }

    /// <summary>What anybody of this level gets done in a week, before anything else counts.</summary>
    public static Amount WorkAt(this Reading reading, Amount level) => reading.The<WorkNumbers>() is var numbers ? numbers.Least + numbers.EachLevel * (level - Amount.Of(1)).AsShare() : default;

    /// <summary>What they would put out there. The building's toggles are not counted: whether they run hangs on all who are there.</summary>
    public static Amount WorkOf(this Reading reading, Id<Unit> unit, Key<BuildingKind> building, Key<Skill> skill) =>
        Together(reading.WorkIn(unit, building, skill).Total, reading.WithoutToggles(building).Total, reading.OutputTimes(building));

    /// <summary>What comes of so much work there, once the building has done its part, with the toggles that could run now for the work of all.</summary>
    public static Amount OutputOf(this Reading reading, Amount work, Amount ofAll, Key<BuildingKind> building) =>
        Together(work, reading.EffectivenessFor(building, ofAll).Total, reading.OutputTimes(building));

    /// <summary>Everybody who can do this job and doesn't yet, the best first.</summary>
    public static Seq<Candidate> Candidates(this Reading reading, Seat seat) => reading.JobOf(seat)?.Skill is not { } skill ? [] : reading.Here()
        .Where(unit => reading.SeatOf(unit) != seat && reading.WhyCantWork(unit, seat) is null)
        .Select(unit => new Candidate(unit, reading.WorkOf(unit, seat.Building, skill)))
        .OrderByDescending(candidate => candidate.Output)
        .ToSeq();

    /// <summary>What the people of a building get done this week, before Effectiveness; each is a reason.</summary>
    public static Sum<Amount> StaffWork(this Reading reading, Key<BuildingKind> building)
    {
        Seq<Worker> workers = reading.WorkersIn(building);
        return new(Together(workers), workers.Select(worker => new Bonus(Line.Of("work/work-of", ("who", new Somebody(worker.Unit))), new InBuilding(building)) { Plus = worker.Work.Hundredths }).ToSeq());
    }

    internal static Seq<Worker> WorkersIn(this Reading reading, Key<BuildingKind> building) => reading.Workers(building).Select(unit => reading.AsWorker(unit, building)).ToSeq();

    /// <summary>The same if nobody were away.</summary>
    internal static Seq<Worker> WorkersAtHome(this Reading reading, Key<BuildingKind> building) => reading.Def(building).Jobs.Where(job => job.IsWork)
        .SelectMany(job => reading.Sitting(new(building, job.Name))).Union(reading.TeachersIn(building))
        .Select(unit => reading.AsWorker(unit, building)).ToSeq();

    internal static Amount Together(Seq<Worker> workers) => workers.Aggregate(Amount.Zero, (sum, worker) => sum + worker.Work);

    /// <summary>Multiplied first, rounded once.</summary>
    internal static Amount Together(Amount work, Share effectiveness, Share times) =>
        new(Rounding.Divide((Int128)work.Hundredths * effectiveness.Parts * times.Parts, (Int128)Share.Whole * Share.Whole));

    internal static Sum<Share> WithoutToggles(this Reading reading, Key<BuildingKind> building) => reading.Raise(WorkModule.Effectiveness, building, Share.All);

    internal static Share OutputTimes(this Reading reading, Key<BuildingKind> building) => reading.Raise(WorkModule.OutputTimes, building, Share.All).Total;

    private static Worker AsWorker(this Reading reading, Id<Unit> unit, Key<BuildingKind> building)
    {
        Key<Skill> skill = reading.DutyOf(unit)?.Teaches is { } teaches && teaches.Building == building ? teaches.Skill : reading.JobOf(reading.SeatOf(unit)!)!.Skill!.Value;
        return new(unit, skill, reading.WorkingLevel(unit, skill).Total, reading.WorkIn(unit, building, skill).Total);
    }
}
