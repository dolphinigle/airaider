using Misfits.Core;
using Misfits.Fort;

namespace Misfits.Records;

internal enum Counting
{
    /// <summary>No company yet.</summary>
    NotYet,
    /// <summary>It is just beginning, and what that tells is no deed of the player's.</summary>
    FromNowOn,
    Yes,
}

/// <param name="Followed">In the order in which the player took them.</param>
/// <param name="Called">The moment of their card has come.</param>
/// <param name="Shown">Their card has opened by itself. It does so once.</param>
internal sealed record GoalsHere(Counting Count, Seq<Key<Goal>> Followed, Seq<Key<Goal>> Called, Seq<Key<Goal>> Shown);

/// <summary>Of one goal. An earlier company may have brought them.</summary>
internal sealed record StepsDone(Seq<string> Names);

public sealed record FollowGoal(Key<Goal> Goal) : Command;

public sealed record DropGoal(Key<Goal> Goal) : Command;

public sealed record StepDone(Key<Goal> Goal, string Step) : Fact;

public sealed record GoalDone(Key<Goal> Goal) : Fact;

/// <summary>Its card opens by itself.</summary>
public sealed record GoalOpened(Key<Goal> Goal) : Fact;

public static class Following
{
    /// <summary>By name, in the order in which they were done.</summary>
    public static Seq<string> StepsDone(this Reading reading, Key<Goal> goal) => reading.Row(RecordState.Steps.Table, goal)?.Names ?? [];

    public static bool IsDone(this Reading reading, Key<Goal> goal) => reading.StepsDone(goal) is var done && reading.Def(goal).Steps.All(step => done.Contains(step.Name));

    public static Seq<Key<Goal>> FollowedGoals(this Reading reading) => reading.Goals().Followed;

    /// <summary>In the menu: what it comes after is done, and it isn't done itself.</summary>
    public static Seq<Goal> OpenGoals(this Reading reading) => reading.Defs<Goal>().Where(goal => reading.WhyNotOpen(goal) is null).OrderBy(goal => goal.Order).ToSeq();

    /// <summary>In the order of the rules. An earlier company may have done them: when it was, the profile knows, not the save.</summary>
    public static Seq<Goal> DoneGoals(this Reading reading) => reading.Defs<Goal>().Where(goal => reading.IsDone(goal.Key)).OrderBy(goal => goal.Order).ToSeq();

    /// <summary>A company begins. What it tells of itself as it does isn't counted.</summary>
    /// <param name="before">What the player has done in earlier companies.</param>
    public static void BeginGoals(this Change change, IEnumerable<(Key<Goal> Goal, Seq<string> Steps)> before)
    {
        foreach ((Key<Goal> goal, Seq<string> steps) in before) change.Put(RecordState.Steps, goal, new(steps));
        change.Set(RecordState.Goals, new(Counting.FromNowOn, change.Now.Defs<Goal>().Where(goal => goal.FromStart && !change.Now.IsDone(goal.Key)).Select(goal => goal.Key).ToSeq(), Called: [], Shown: []));
    }

    internal static GoalsHere Goals(this Reading reading) => reading.Of(RecordState.Goals.Part);

    internal static void Finish(this Change change, Key<Goal> goal, string step)
    {
        change.Put(RecordState.Steps, goal, new([.. change.Now.StepsDone(goal), step]));
        change.Tell(new StepDone(goal, step));
        if (!change.Now.IsDone(goal)) return;
        change.Drop(goal);
        if (change.Now.Def(goal).Wins is { } decoration) change.Win(decoration);
        change.Tell(new GoalDone(goal));
    }

    /// <summary>
    /// Every card opens at its moment, also where several are due (point 4748): the player reads them one after the other. None opens for what is done
    /// already. It is followed if there is room.
    /// </summary>
    internal static void OpenCards(this Change change)
    {
        Reading now = change.Now;
        GoalsHere goals = now.Goals();
        foreach (Goal due in goals.Called.Where(goal => !goals.Shown.Contains(goal)).Select(now.Def).Where(goal => now.WhyNotOpen(goal) is null).OrderBy(goal => goal.Order).ToArray())
        {
            change.Set(RecordState.Goals, change.Now.Goals() is var before ? before with { Shown = [.. before.Shown, due.Key] } : before);
            if (change.Now.WhyNotFollow(due.Key) is null) change.Follow(due.Key);
            change.Tell(new GoalOpened(due.Key));
        }
    }

    internal static void Add(Registry to)
    {
        to.Condition<GoalIsDone>((reading, asked, _) => reading.IsDone(asked.Goal));
        to.Command<FollowGoal>((reading, follow) => reading.WhyNotFollow(follow.Goal), (change, follow) => change.Follow(follow.Goal));
        to.Command<DropGoal>((reading, drop) => reading.FollowedGoals().Contains(drop.Goal) ? null : Refusal.Because("records/goal-not-followed"), (change, drop) => change.Drop(drop.Goal));
        to.Offer<Key<Goal>>((reading, goal) => [reading.FollowedGoals().Contains(goal) ? new DropGoal(goal) : new FollowGoal(goal)]);
    }

    private static Refusal? WhyNotFollow(this Reading reading, Key<Goal> goal) => reading.WhyNotOpen(reading.Def(goal))
        ?? (reading.FollowedGoals().Contains(goal) ? Refusal.Because("records/goal-followed")
            : reading.FollowedGoals().Count >= reading.The<RecordNumbers>().MostFollowed ? Refusal.Because("records/goals-full", ("most", Amount.Of(reading.The<RecordNumbers>().MostFollowed))) : null);

    private static Refusal? WhyNotOpen(this Reading reading, Goal goal)
    {
        if (reading.IsDone(goal.Key)) return Refusal.Because("records/goal-done");
        bool isOpen = goal.After.All(reading.IsDone) && (!goal.HiddenUntilThen || reading.Goals().Called.Contains(goal.Key))
            && reading.Holds(goal.OpensWhen, Cast.Nobody);
        return isOpen ? null : Refusal.Because("records/goal-not-open");
    }

    private static void Follow(this Change change, Key<Goal> goal) => change.Set(RecordState.Goals, change.Now.Goals() is var goals ? goals with { Followed = [.. goals.Followed, goal] } : goals);

    private static void Drop(this Change change, Key<Goal> goal) =>
        change.Set(RecordState.Goals, change.Now.Goals() is var goals ? goals with { Followed = goals.Followed.Where(one => one != goal).ToSeq() } : goals);
}
