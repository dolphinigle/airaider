using Misfits.Core;
using Misfits.Fort;

namespace Misfits.Records;

internal static class ContentRules
{
    private static readonly string[] Pages =
        ["captives", "factions", "fort", "fortune", "goods", "items", "jobs", "morale", "people", "prestige", "quests", "recruits", "relics", "side-quests", "squad", "terror", "toggles", "week"];

    public static void Add(Registry to)
    {
        to.Check<Goal>((reading, goal) => [.. OfGoal(reading, goal), .. goal.Steps.SelectMany(step => OfStep(reading, step))]);
        to.Check<News>((_, news) => news.Stories.Count == 0 || news.After.Count == 0 ? ["it has no story, or nothing it tells of."] : []);
    }

    private static IEnumerable<string> OfGoal(Reading reading, Goal goal)
    {
        if (goal.Steps.Count == 0) yield return "there is nothing to do for it.";
        if (goal.Steps.Select(step => step.Name).Distinct().Count() != goal.Steps.Count) yield return "two of its steps have the same name.";
        if (goal.OpensWhen.NeedAFact()) yield return "it opens as things stand, not by a deed.";
        if (goal.HiddenUntilThen && goal.Appears.Count == 0) yield return "it is hidden for good: it never appears.";
        if (ComesAfter(reading, goal).Contains(goal.Key)) yield return "it comes after itself.";
        foreach (Goal other in reading.Defs<Goal>().Where(other => other.Order < goal.Order && other.Wins is not null && other.Wins == goal.Wins)) yield return $"{other.Key} wins the same.";
    }

    private static IEnumerable<string> OfStep(Reading reading, GoalStep step)
    {
        if (step.When.Count == 0) yield return $"{step.Name} would be done from the start: it has no condition.";
        if (!IsPage(reading, step.LeadsTo)) yield return $"{step.Name} leads to {step.LeadsTo}, and there is no such page.";
    }

    /// <summary>All that must be done before it, however far back.</summary>
    private static HashSet<Key<Goal>> ComesAfter(Reading reading, Goal goal)
    {
        HashSet<Key<Goal>> before = [];
        Queue<Key<Goal>> next = new(goal.After);
        while (next.TryDequeue(out Key<Goal> one))
            if (before.Add(one))
                foreach (Key<Goal> earlier in reading.Def(one).After) next.Enqueue(earlier);
        return before;
    }

    private static bool IsPage(Reading reading, string leadsTo) => leadsTo.Split('/') switch
    {
        [var page] => Pages.Contains(page),
        ["building", var building] => reading.Find(new Key<BuildingKind>(building)) is not null,
        ["build" or "jobs", var what] => reading.Find(new Key<BuildingKind>(what)) is not null || Enum.TryParse<BuildingGroup>(what, ignoreCase: true, out _),
        _ => false,
    };
}
