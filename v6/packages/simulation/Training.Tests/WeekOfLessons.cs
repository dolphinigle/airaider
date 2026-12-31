using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Work;

namespace Misfits.Training.Tests;

internal static class WeekOfLessons
{
    /// <summary>As much of a week as lessons need, in its order. The next one has begun after it.</summary>
    public static Seq<Fact> Week(this TestGame game)
    {
        List<Fact> facts = [.. game.Do(TrainingModule.SeatLessons)];
        foreach (Step step in game.Now.Run()) facts.AddRange(game.Do(step));
        foreach (Step step in new[] { TrainingModule.LessonsPay, TrainingModule.LessonsEnd }) facts.AddRange(game.Do(step));
        game.NextWeek();
        return facts.ToSeq();
    }
}
