using Misfits.Core;
using Misfits.Fort;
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

/// <param name="WithToggles">Whether what the building's toggles give helps them.</param>
public sealed record Teaching(Key<BuildingKind> Building, Key<Skill> Skill, bool WithToggles);

/// <summary>A bed of a dormitory or a cell of a prison. It has no number: nothing hangs on which it is.</summary>
/// <param name="For">Merc or Thrall. It can be held for somebody who isn't one yet.</param>
public sealed record Bed(Standing For);

internal static class WorkState
{
    public static readonly TablePen<Id<Unit>, Seat> Seats = new("seats", 1);
    public static readonly TablePen<Id<Unit>, Duty> Duties = new("duties", 1);
    public static readonly TablePen<Id<Unit>, Bed> Beds = new("beds", 1);
}
