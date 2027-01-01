using Misfits.Core;
using Misfits.Epithets;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Modules;
using Misfits.Relics;
using Misfits.Testing;
using Misfits.TestCompany;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Records.Tests;

/// <summary>Goals are done step by step, open one another and come up on their own, one a week.</summary>
public sealed class FollowingTests
{
    private static readonly Key<Goal> Quest = new("the-first-quest"), Fame = new("introduction-to-fame"), Relic = new("the-first-relic"), Fortune = new("introduction-to-fortune"), Wounds = new("healing-wounds"), Prepared = new("well-prepared"), Production = new("introduction-to-production"), Efficiency = new("introduction-to-efficiency");
    private static readonly Key<BuildingKind> RelicRoom = new("reliquary");

    private readonly TestGame _game = New();

    [Fact]
    public void ACompanyBeginsWithTheFirstQuestAndNothingDone()
    {
        TestGame game = new(GameModules.All());
        Assert.DoesNotContain(game.Must(new BeginCompany()), fact => fact is StepDone);
        Assert.Equal([Quest], game.Now.FollowedGoals());
        Assert.All(game.Now.Defs<Goal>(), goal => Assert.Empty(game.Now.StepsDone(goal.Key)));
        Assert.Contains(new StepDone(Relic, "give-a-relic-to-a-merc-or-thrall"), game.Do(change => change.Tell(new RelicGiven(new(1), From: null, new(2)))));
    }

    [Fact]
    public void AStepStaysDoneWhateverBecomesOfWhatWasDone()
    {
        Begin();
        _game.Do(change => change.Build(new("colosseum")));
        Id<Unit> ann = _game.Joins(Standing.Merc, "melee");
        Assert.Contains(new StepDone(Fame, "assign-a-worker-to-a-prestige-building"), _game.Must(new GiveJob(ann, Gladiator)));
        _game.Must(new TakeOffJob(ann));
        Assert.Contains("assign-a-worker-to-a-prestige-building", _game.Now.StepsDone(Fame));
        Assert.DoesNotContain(_game.Must(new GiveJob(ann, Gladiator)), fact => fact is StepDone);
    }

    [Fact]
    public void WhatAnEarlierCompanyDidNeedsDoingNoMore()
    {
        Begin((Relic, ["build-the-relic-room"]), (Fame, StepsOf(Fame)));
        Seq<Fact> told = _game.Do(change => change.Tell(new RelicGiven(new(1), From: null, new(2))));
        Assert.Contains(new StepDone(Relic, "give-a-relic-to-a-merc-or-thrall"), told);
        Assert.Contains(new GoalDone(Relic), told);
        Assert.True(_game.Now.HasWon(_game.Now.Def(Relic).Wins!.Value));
        Assert.True(_game.Now.IsDone(Relic));
        // What was finished in an earlier company wins nothing here: NewGame brings its decoration.
        Assert.False(_game.Now.HasWon(_game.Now.Def(Fame).Wins!.Value));
    }

    [Fact]
    public void AGoalThatIsDoneOpensTheNextAndIsFollowedNoMore()
    {
        Begin();
        Assert.Equal("records/goal-not-open", _game.Refused(new FollowGoal(Prepared)));
        foreach (string step in StepsOf(Quest)) _game.Do(change => change.Finish(Quest, step));
        Assert.Empty(_game.Now.FollowedGoals());
        _game.Must(new FollowGoal(Prepared));
        Assert.Equal("records/goal-done", _game.Refused(new FollowGoal(Quest)));
    }

    [Fact]
    public void FiveAreFollowedAtMost()
    {
        // Everything that something else comes after is done, so many are open at once.
        Begin([.. _game.Now.Defs<Goal>().SelectMany(goal => goal.After).Distinct().Select(goal => (goal, StepsOf(goal)))]);
        Key<Goal>[] open = [.. _game.Now.OpenGoals().Select(goal => goal.Key)];
        foreach (Key<Goal> goal in open[..5]) _game.Must(new FollowGoal(goal));
        Assert.Equal("records/goal-followed", _game.Refused(new FollowGoal(open[0])));
        Assert.Equal("records/goals-full", _game.Refused(new FollowGoal(open[5])));
        _game.Must(new DropGoal(open[0]));
        Assert.Equal("records/goal-not-followed", _game.Refused(new DropGoal(open[0])));
        _game.Must(new FollowGoal(open[5]));
        Assert.Equal(open[1..6], _game.Now.FollowedGoals());
    }

    [Fact]
    public void OneCardOpensAWeekAndEachOnce()
    {
        Begin((Fame, StepsOf(Fame)));
        _game.Do(change => change.Tell(new FirstFind()));
        _game.Do(change => change.HasReached(34));
        Assert.Equal([Fortune], CardsOfAWeek());
        Assert.Equal([Relic], CardsOfAWeek());
        Assert.Empty(CardsOfAWeek());
        Assert.Equal([Quest, Fortune, Relic], _game.Now.FollowedGoals());
    }

    [Fact]
    public void AMomentThatCameTooEarlyIsNotForgotten()
    {
        Begin();
        _game.Do(change => change.Tell(new TierRaised(WorkYard, 2)));
        Assert.Empty(CardsOfAWeek());
        foreach (string step in StepsOf(Production)) _game.Do(change => change.Finish(Production, step));
        Assert.Equal([Efficiency], CardsOfAWeek());
    }

    [Fact]
    public void WhatIsDoneBeforeItsMomentOpensNoCard()
    {
        Begin((Fame, StepsOf(Fame)), (Fortune, StepsOf(Fortune)));
        _game.Do(change => change.Tell(new FirstFind()));
        Assert.Empty(CardsOfAWeek());
    }

    [Fact]
    public void SomeAreNotInTheMenuBeforeTheirMoment()
    {
        Begin((Fame, StepsOf(Fame)));
        Assert.DoesNotContain(_game.Now.OpenGoals(), goal => goal.Key == Wounds || goal.Key == Relic);
        Id<Unit> ann = _game.Joins(Standing.Merc, "melee");
        _game.Hurt(ann, 1);
        Assert.DoesNotContain(_game.Now.OpenGoals(), goal => goal.Key == Wounds);
        _game.Do(change => change.HasReached(15));
        _game.Do(change => change.HasReached(34));
        _game.Hurt(ann, 1);
        Assert.Equal([Wounds, Relic], _game.Now.OpenGoals().Select(goal => goal.Key).Where(goal => goal == Wounds || goal == Relic));
    }

    [Fact]
    public void TheFirstWhoEverDoesADeedWinsTheFortSomething()
    {
        Epithet epithet = _game.Now.Defs<Epithet>().First(one => one.Wins is not null);
        _game.Do(change => change.Tell(new EpithetEarned(new(1), epithet.Key, IsFirst: false)));
        Assert.False(_game.Now.HasWon(epithet.Wins!.Value));
        _game.Do(change => change.Tell(new EpithetEarned(new(1), epithet.Key, IsFirst: true)));
        Assert.True(_game.Now.HasWon(epithet.Wins!.Value));
    }

    [Fact]
    public void BeforeACompanyBeginsNothingCounts() => Assert.Empty(_game.Do(change => change.Build(RelicRoom)).OfType<StepDone>());

    private void Begin(params (Key<Goal>, Seq<string>)[] before) => _game.Do(change => change.BeginGoals(before));

    private Seq<string> StepsOf(Key<Goal> goal) => _game.Now.Def(goal).Steps.Select(step => step.Name).ToSeq();

    private Key<Goal>[] CardsOfAWeek() => [.. _game.Do(RecordsModule.OpenAGoal).OfType<GoalOpened>().Select(opened => opened.Goal)];
}
