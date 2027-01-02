using Misfits.Core;
using Misfits.Records;
using Misfits.TestCompany;
using Misfits.Testing;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

/// <summary>The goals as the fort, their menu and their cards show them.</summary>
public sealed class GoalsPageTests
{
    private static readonly Key<Goal> Quest = new("the-first-quest"), Fame = new("introduction-to-fame"), Prepared = new("well-prepared");

    /// <summary>Of a fort in which nothing stands yet, and of one where all does.</summary>
    [Fact]
    public void EveryStepOfEveryGoalLeadsSomewhere()
    {
        foreach (Reading reading in new[] { New().Now, FullFort.New().Now })
            foreach (Goal goal in reading.Defs<Goal>())
                Assert.All(reading.GoalView(goal.Key).Steps, step => Assert.NotNull(step.Leads));
    }

    [Fact]
    public void AStepLeadsToWhereItCanBeDone()
    {
        TestGame game = New();
        Assert.Equal(new GoalWay.ToBuild(BuildFamily.Quests, new("war-room")), Step(game, Quest, "build-the-map-room"));
        Assert.Equal(new GoalWay.ToSquad(), Step(game, Quest, "choose-a-squad-for-the-quest"));
        // Any of them will do, and the game doesn't say which.
        Assert.Equal(new GoalWay.ToBuild(BuildFamily.Prestige, null), Step(game, Fame, "build-any-prestige-building"));
        // Until the building stands, its upgrades are to be had by building it.
        Key<Goal> items = new("battle-items");
        Assert.Equal(new GoalWay.ToBuild(BuildFamily.Quests, new("arsenal")), Step(game, items, "unlock-a-battle-item-in-the-supply-room"));
        game.Do(change => change.Build(new("arsenal")));
        Assert.Equal(new GoalWay.ToBuilding(new("arsenal"), IsToUpgrades: true), Step(game, items, "unlock-a-battle-item-in-the-supply-room"));
    }

    [Fact]
    public void TheListIsThePlayersAndHoldsSoMany()
    {
        TestGame game = FullFort.New();
        GoalsView goals = game.Now.GoalsView();
        Assert.Equal(Quest, goals.Followed[0].Key);
        Assert.DoesNotContain(goals.Others, goal => goals.Followed.Any(one => one.Key == goal.Key));
        while (!game.Now.GoalsView().IsFull) game.Must(game.Now.GoalsView().Others[0].Turns!);
        Assert.Equal(goals.Most, game.Now.GoalsView().Followed.Count);
        Assert.All(game.Now.GoalsView().Others, goal => Assert.Null(goal.Turns));
        game.Must(game.Now.GoalsView().Followed[^1].Turns!);
        Assert.False(game.Now.GoalsView().IsFull);
    }

    [Fact]
    public void AGoalThatIsDoneSaysWhatItOpened()
    {
        TestGame game = FullFort.New();
        game.Do(change => change.BeginGoals([(Quest, game.Now.Def(Quest).Steps.Select(step => step.Name).ToSeq())]));
        GoalDoneView done = game.Now.GoalDoneView(Quest);
        Assert.Contains(done.Opens, goal => goal.Key == Prepared);
        Assert.True(done.Goal is { Wins: not null, Points: > 0 } && done.Goal.Steps.All(step => step.IsDone));
        Assert.Contains(game.Now.GoalsView().Done, goal => goal.Key == Quest);
        Assert.All(game.Now.GoalsView().Done, goal => Assert.Null(goal.Now));
        Assert.DoesNotContain(game.Now.GoalsView().Followed.Concat(game.Now.GoalsView().Others), goal => goal.Key == Quest);
    }

    private static GoalWay Step(TestGame game, Key<Goal> goal, string name) => game.Now.GoalView(goal).Steps.Single(step => step.Name == name).Leads;
}
