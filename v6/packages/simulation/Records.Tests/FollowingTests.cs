using Misfits.Core;
using Misfits.Epithets;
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
    private static readonly Key<Goal> Quest = new("the-first-quest"), Fame = new("introduction-to-fame"), Relic = new("the-first-relic"), Recruit = new("the-first-recruit"), Market = new("the-market"), Wounds = new("healing-wounds"), Prepared = new("well-prepared"), Production = new("introduction-to-production"), Efficiency = new("introduction-to-efficiency");
    private static readonly Key<BuildingKind> RelicRoom = new("reliquary");

    private readonly TestGame _game = New();

    [Fact]
    public void ACompanyBeginsWithTheFirstQuestAndNothingDone()
    {
        TestGame game = new(GameModules.All());
        Assert.DoesNotContain(game.Founds(), fact => fact is StepDone);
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
        // Everything that something else comes after is done, and every building can be built, so many are open at once.
        Begin([.. _game.Now.Defs<Goal>().SelectMany(goal => goal.After).Distinct().Select(goal => (goal, StepsOf(goal)))]);
        _game.Do(change =>
        {
            foreach (int prestige in new[] { 10, 15, 22, 25, 28, 34, 51, 77, 102, 143, 271 }) change.HasReached(prestige);
        });
        foreach (Key<Goal> goal in _game.Now.FollowedGoals()) _game.Must(new DropGoal(goal));
        Key<Goal>[] open = [.. _game.Now.OpenGoals().Select(goal => goal.Key)];
        foreach (Key<Goal> goal in open[..5]) _game.Must(new FollowGoal(goal));
        Assert.Equal("records/goal-followed", _game.Refused(new FollowGoal(open[0])));
        Assert.Equal("records/goals-full", _game.Refused(new FollowGoal(open[5])));
        _game.Must(new DropGoal(open[0]));
        Assert.Equal("records/goal-not-followed", _game.Refused(new DropGoal(open[0])));
        _game.Must(new FollowGoal(open[5]));
        Assert.Equal(open[1..6], _game.Now.FollowedGoals());
    }

    /// <summary>A card comes at once when its moment does (D-1103 points 4435, 4437).</summary>
    [Fact]
    public void ACardOpensAtItsMomentAndOnce()
    {
        Begin();
        Assert.Equal([Market], CardsOf(change => change.HasReached(25)));
        Assert.Equal([Relic], CardsOf(change => change.HasReached(34)));
        Assert.Empty(CardsOf(change => change.HasReached(34)));
        Assert.Equal([Quest, Market, Relic], _game.Now.FollowedGoals());
    }

    [Fact]
    public void OfTwoAtTheSameMomentTheSecondComesTheNextWeek()
    {
        Begin();
        Assert.Equal([Market], CardsOf(change =>
        {
            change.HasReached(34);
            change.HasReached(25);
        }));
        Assert.Empty(CardsOf(_ => { }));
        Assert.Equal([Relic], NextWeek());
        Assert.Empty(NextWeek());
    }

    [Fact]
    public void OneIsDoneAndTheNextComesUp()
    {
        Begin();
        Assert.Equal([Fame], CardsOf(change => FinishAll(change, Recruit)));
        Assert.Equal([Production], CardsOf(change => FinishAll(change, Fame)));
    }

    [Fact]
    public void AMomentThatCameTooEarlyIsNotForgotten()
    {
        Begin();
        Assert.Empty(CardsOf(change => change.Tell(new TierRaised(WorkYard, 2))));
        FinishesAll(Recruit);
        FinishesAll(Fame);
        // A fighter who goes along and the tiles are due as well; they come first, one each week.
        Assert.Contains(Efficiency, CardsOf(change => FinishAll(change, Production)).Concat(NextWeek()).Concat(NextWeek()));
    }

    /// <summary>A second company knows what the first did, and still nothing comes up before its building can be built.</summary>
    [Fact]
    public void WhatAnEarlierCompanyDidOpensNothingTooEarly()
    {
        TestGame game = new(GameModules.All());
        game.Do(change => change.BeginGoals([(Recruit, StepsOf(Recruit))]));
        Assert.DoesNotContain(game.Now.OpenGoals(), goal => goal.Key == Fame);
        Assert.Equal([Fame], game.Do(change => change.HasReached(10)).OfType<GoalOpened>().Select(opened => opened.Goal));
    }

    [Fact]
    public void WhatIsDoneBeforeItsMomentOpensNoCard()
    {
        Begin((Relic, StepsOf(Relic)));
        Assert.Empty(CardsOf(change => change.HasReached(34)));
    }

    [Fact]
    public void SomeAreNotInTheMenuBeforeTheirMoment()
    {
        Begin();
        Id<Unit> ann = _game.Joins(Standing.Merc, "melee");
        _game.Hurt(ann, 1);
        Assert.DoesNotContain(_game.Now.OpenGoals(), goal => goal.Key == Wounds || goal.Key == Relic);
        _game.Do(change => change.HasReached(15));
        _game.Hurt(ann, 1);
        Assert.Contains(_game.Now.OpenGoals(), goal => goal.Key == Wounds);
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

    private Key<Goal>[] CardsOf(Action<Change> does) => CardsIn(_game.Do(does));

    private Key<Goal>[] NextWeek() => CardsIn(_game.Do(RecordsModule.OpenLateGoals));

    private static Key<Goal>[] CardsIn(Seq<Fact> told) => [.. told.OfType<GoalOpened>().Select(opened => opened.Goal)];

    private void FinishesAll(Key<Goal> goal) => _game.Do(change => FinishAll(change, goal));

    private static void FinishAll(Change change, Key<Goal> goal)
    {
        foreach (GoalStep step in change.Now.Def(goal).Steps) change.Finish(goal, step.Name);
    }
}
