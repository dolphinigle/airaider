using Misfits.Core;
using Misfits.Fort;
using Misfits.Records;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>Of several buildings that would do, the one somebody of the company is best for (D-1103 point 4697).</summary>
/// <param name="Says">"Build the Garden: Rusk is good at growing things."</param>
public sealed record BuildHintView(Key<BuildingKind> Building, PersonView Who, Line Says);

public static class BuildHintShown
{
    /// <summary>For a step that wants any of several buildings. None: it names none, it is done, or nobody has learned what is worked with there.</summary>
    internal static BuildHintView? HintFor(this Reading reading, Goal goal, GoalStep step)
    {
        if (!step.NamesTheBest || reading.StepsDone(goal.Key).Contains(step.Name)) return null;
        var best = (from building in step.When.OfType<SomeStand>().SelectMany(asked => asked.Of)
                    where reading.CanComeNext(building)
                    from skill in reading.Def(building).Jobs.Select(job => job.Skill).OfType<Key<Skill>>().Distinct()
                    from who in new[] { reading.BestWith(skill).Highest }.OfType<WorkerThere>()
                    orderby who.Skill!.Own descending, who.Skill!.Star.Halves descending
                    select (Building: building, Skill: skill, who.Who)).FirstOrDefault();
        return best.Who is null ? null : new(best.Building, best.Who, Line.Of("fort-page/build/hint", ("building", reading.BuildingName(best.Building)), ("who", best.Who.Name), ("doing", reading.WordOf(best.Skill, "doing"))));
    }

    /// <summary>What the goals the player can do now ask to build. None: no step of theirs names one.</summary>
    internal static BuildHintView? HintOfTheGoals(this Reading reading) =>
        reading.GoalsView() is var goals ? goals.Followed.Concat(goals.Others).SelectMany(goal => goal.Steps).Select(step => step.Hint).FirstOrDefault(hint => hint is not null) : null;
}
