using Misfits.Core;
using Misfits.Units;

namespace Misfits.Training;

public sealed record LessonBegan(Lesson Lesson) : Fact;

/// <summary>Before it had reached anything it was for, or all of it.</summary>
public sealed record LessonStopped(Lesson Lesson) : Fact;

/// <summary>A week of it.</summary>
/// <param name="Xp">What of it counted.</param>
public sealed record LessonGiven(Id<Unit> Pupil, Id<Unit> Teacher, Key<Skill> Skill, Amount Xp) : Fact;

public sealed record LessonFinished(Id<Unit> Pupil, Id<Unit> Teacher, Key<Skill> Skill, int From, int To) : Fact;

public sealed record LessonWaited(Lesson Lesson, Waits Why) : Fact;
