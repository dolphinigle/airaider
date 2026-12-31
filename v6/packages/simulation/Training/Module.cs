using Misfits.Core;
using Misfits.Units;

namespace Misfits.Training;

/// <summary>Lessons: one teaches, one learns.</summary>
public sealed class TrainingModule : Module
{
    /// <summary>What a pupil gets out of a week, from what the teacher puts in.</summary>
    public static readonly Stat<Id<Unit>, Amount> LessonXp = new("LessonXp", (_, pupil) => [new OneUnit(pupil)]);

    /// <summary>Once it is known who is away, and before anybody works.</summary>
    public static readonly Step SeatLessons = new("lessons begin", Lessons.SeatAll);

    /// <summary>Once the work is done, and Morale and Terror are set.</summary>
    public static readonly Step LessonsPay = new("lessons are learned", Lessons.PayAll);

    public static readonly Step LessonsEnd = new("finished lessons end", Lessons.EndAll);

    public override void Add(Registry to)
    {
        to.Says<Teaches>();
        to.Language<Aim>();
        to.Says<LearnSkill>();
        to.Numbers<TrainingNumbers>("training/numbers");
        to.Part(TrainingState.Lessons.Table);
        to.Stat(LessonXp);
        to.Fact<LessonBegan>();
        to.Fact<LessonStopped>();
        to.Fact<LessonGiven>();
        to.Fact<LessonFinished>();
        to.Fact<LessonWaited>();
        Lessons.Add(to);
    }
}
