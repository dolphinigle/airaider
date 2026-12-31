using Misfits.Core;
using Misfits.Units;

namespace Misfits.Training;

/// <summary>The building goes by what the pupil is.</summary>
/// <param name="Level">Which it is to bring them to.</param>
public sealed record Teach(Id<Unit> Pupil, Key<Skill> Skill, Id<Unit> Teacher, int Level) : Command
{
    /// <summary>This lesson stops for it.</summary>
    public Id<Lesson>? InsteadOf { get; init; }
}

public sealed record ChangeTeacher(Id<Lesson> Lesson, Id<Unit> Teacher) : Command;

public sealed record ChangeTarget(Id<Lesson> Lesson, int Level) : Command;

public sealed record StopLesson(Id<Lesson> Lesson) : Command;
