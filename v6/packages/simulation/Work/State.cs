using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Work;

/// <summary>A job in a building. Whoever has it keeps it while they are away.</summary>
/// <param name="Job">Its name among the jobs of the building.</param>
public sealed record Seat(Key<BuildingKind> Building, string Job);

public enum DutyKind
{
    /// <summary>Picked for the quest. They work on until the squad is full.</summary>
    Planned,
    OnQuest,
    OnLoan,
    InLesson,
    /// <summary>On the run: nothing can be done with them.</summary>
    Escaped,
}

/// <summary>What keeps somebody from their job. It is written by whoever sends them.</summary>
/// <param name="Until">The last week of it. None: until it is ended.</param>
public sealed record Duty(DutyKind Kind, int? Until = null)
{
    /// <summary>Of somebody planned: the squad has all it takes, so it will leave.</summary>
    public bool IsSquadFull { get; init; }
    /// <summary>Only of the teacher in a lesson, who works in the building meanwhile.</summary>
    public Teaching? Teaches { get; init; }

    public bool IsAway => Kind != DutyKind.Planned || IsSquadFull;
}

public sealed record Teaching(Key<BuildingKind> Building, Key<Skill> Skill);

/// <summary>A bed of a dormitory or a cell of a prison. It has no number: nothing hangs on which it is.</summary>
/// <param name="For">Merc or Thrall. It can be held for somebody who isn't one yet.</param>
public sealed record Bed(Standing For);

/// <summary>What the player wants made in a building with tiles.</summary>
/// <param name="Tiles">The recipe that is painted on each, by its number from 0. An empty one isn't here.</param>
/// <param name="IsAuto">The building paints them itself.</param>
/// <param name="Never">What it must not paint by itself.</param>
public sealed record Painting(ImmutableSortedDictionary<int, Key<Recipe>> Tiles, bool IsAuto, Seq<Key<Recipe>> Never, ImmutableSortedDictionary<Holding, Limits> Limits);

/// <summary>How much of something the player wants from a building.</summary>
/// <param name="Until">It makes no more once so much is there. None: never enough.</param>
/// <param name="AtLeast">Below this it comes before all others, when the building paints by itself.</param>
/// <param name="Priority">Among those that are below it: the highest first.</param>
public sealed record Limits(Amount? Until, Amount AtLeast, int Priority)
{
    public static readonly Limits None = new(Until: null, Amount.Zero, Priority: 1);
}

/// <summary>What came of a building's last week of work. It stays as it was when people are moved about for the next.</summary>
/// <param name="Work">What its people did of it, before Effectiveness; where goods are made, only what the tiles took.</param>
public sealed record Done(Amount Work, Share Effectiveness, Amount Output, Seq<WorkerPart> Parts, Seq<Made> Made, Seq<ToggleTurn> Toggles);

/// <summary>One worker's part of the output.</summary>
/// <param name="Skill">The one they worked with.</param>
public sealed record WorkerPart(Id<Unit> Unit, Key<Skill> Skill, Amount Output);

/// <summary>What the fort has made of a good since it stands.</summary>
internal sealed record MadeSoFar(int FirstWeek, Amount HowMuch);

internal static class WorkState
{
    public static readonly TablePen<Id<Unit>, Seat> Seats = new("seats", 1);
    public static readonly TablePen<Id<Unit>, Duty> Duties = new("duties", 1);
    public static readonly TablePen<Id<Unit>, Bed> Beds = new("beds", 1);
    /// <summary>A building without a row is as it was built.</summary>
    public static readonly TablePen<Key<BuildingKind>, Painting> Paintings = new("paintings", 1);
    public static readonly TablePen<Key<BuildingKind>, Done> Done = new("done", 1);
    public static readonly TablePen<Key<Good>, MadeSoFar> MadeSoFar = new("made-so-far", 1);
}
