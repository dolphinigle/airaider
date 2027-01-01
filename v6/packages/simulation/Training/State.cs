using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Training;

/// <summary>One teacher, one pupil, one aim. It stands until it is reached or stopped.</summary>
/// <param name="Begun">The week.</param>
public sealed record Lesson(Id<Lesson> Id, Key<BuildingKind> Building, Id<Unit> Pupil, Id<Unit> Teacher, Aim Aim, int Begun)
{
    /// <summary>The level their Morale or Terror carried as they sat down to it this week. It is paid by that, though they may have less when the week is over.</summary>
    public int Carried { get; init; }
}

/// <summary>What a lesson is for. A module above adds its own, with what it asks of the two.</summary>
public abstract record Aim
{
    /// <summary>In the building for mercs or in the one for thralls.</summary>
    public abstract Standing PlaceFor(Reading reading, Id<Unit> pupil);

    /// <summary>The skill the teacher works with.</summary>
    public abstract Key<Skill> TaughtWith(Reading reading);

    /// <summary>What this aim asks for, beyond what every lesson does.</summary>
    public abstract Refusal? WhyNot(Reading reading, Id<Unit> pupil, Id<Unit> teacher);

    /// <summary>What it needs room for beside a place in the building.</summary>
    /// <param name="stops">A lesson that would stop for it.</param>
    public virtual Refusal? WhyNoRoom(Reading reading, Lesson? stops) => null;

    /// <summary>Why it can't go on this week, though both are there.</summary>
    public virtual Waits WhyWaits(Reading reading, Id<Unit> pupil, Id<Unit> teacher) => Waits.No;

    /// <summary>In one building only one lesson with this aim.</summary>
    public virtual bool IsOneAtATime => false;
}

/// <summary>Why a lesson doesn't go on this week. It stands all the same.</summary>
public enum Waits
{
    No,
    PupilAway,
    TeacherAway,
    PupilInBed,
    TeacherInBed,
    /// <summary>The pupil is as far as their Morale or Terror carries.</summary>
    AtCarried,
    TeacherNotBetter,
}

internal static class TrainingState
{
    public static readonly TablePen<Id<Lesson>, Lesson> Lessons = new("lessons", 1);
}
