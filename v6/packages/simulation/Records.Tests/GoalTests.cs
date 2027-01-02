using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Modules;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Trade;
using Misfits.Units;
using Misfits.Vacation;
using Misfits.Week;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Records.Tests;

/// <summary>What the steps of the goals wait for, asked of the game itself.</summary>
public sealed class GoalTests
{
    private static readonly Lazy<TestGame> Model = new(() => new TestGame(GameModules.All()));

    [Fact]
    public void NoStepIsDoneByItselfAsACompanyBegins()
    {
        TestGame game = Model.Value.Again();
        game.Founds();
        Assert.Empty(game.Now.Defs<Goal>().Where(goal => !goal.HiddenUntilThen).SelectMany(goal => goal.Steps.Where(step => IsDone(game.Now, step, told: null)).Select(step => $"{goal.Key}: {step.Name}")));
    }

    /// <summary>A company begins with more food than that, and nobody has asked for it yet (point 4779).</summary>
    [Fact]
    public void WhatAHiddenGoalAsksCountsFromItsMomentOn()
    {
        TestGame game = Model.Value.Again();
        game.Founds();
        Key<Goal> winter = new("the-first-winter");
        Assert.True(game.Now.FoodStored() >= Amount.Of(30));
        Assert.Empty(game.Now.StepsDone(winter));
        game.Hold(("bread", 30));
        game.Do(change => change.StartAt(9));
        Assert.Equal(["store-30-food"], game.Now.StepsDone(winter));
    }

    [Fact]
    public void AsThingsStandAStepIsDoneOnceWhatItAsksForIsThere()
    {
        TestGame game = New(Farm);
        Assert.True(IsDone(game, "more-production", "build-another-production-building"));
        Assert.False(IsDone(game, "introduction-to-fame", "build-any-prestige-building"));
        game.Do(change => change.Build(Colosseum));
        Assert.True(IsDone(game, "introduction-to-fame", "build-any-prestige-building"));
        Assert.False(IsDone(game, "more-prestige", "build-a-second-prestige-building"));

        Id<Unit> ann = game.Joins(Standing.Merc, "melee");
        Assert.False(IsDone(game, "introduction-to-fame", "assign-a-worker-to-a-prestige-building"));
        game.Must(new GiveJob(ann, Gladiator));
        Assert.True(IsDone(game, "introduction-to-fame", "assign-a-worker-to-a-prestige-building"));
        Assert.False(IsDone(game, "a-better-life", "get-a-merc-to-level-4"));
        game.Knows(ann, "melee", 4);
        Assert.True(IsDone(game, "a-better-life", "get-a-merc-to-level-4"));
        Assert.False(IsDone(game, "introduction-to-terror", "get-a-thrall-to-level-4"));
    }

    [Fact]
    public void ADeedIsDoneWhenItIsTold()
    {
        TestGame game = New();
        Id<Unit> ann = game.Joins(Standing.Merc, "melee"), thrall = game.Joins(Standing.Thrall, "melee");
        Assert.True(IsDone(game, "one-of-us", "have-a-converted-merc-who-has-fully-recovered", new Recovered(ann)));
        Assert.False(IsDone(game, "one-of-us", "have-a-converted-merc-who-has-fully-recovered", new Recovered(thrall)));
        Assert.True(IsDone(game, "thrall-recovery", "have-a-thrall-who-has-fully-recovered", new Recovered(thrall)));
        Assert.True(IsDone(game, "thrall-recovery", "convert-a-captive-to-a-thrall-who-needs-4-weeks-or-less-to-recover", new Converted(thrall, Standing.Thrall, ann, 4)));
        Assert.False(IsDone(game, "thrall-recovery", "convert-a-captive-to-a-thrall-who-needs-4-weeks-or-less-to-recover", new Converted(thrall, Standing.Thrall, ann, 5)));
        Assert.True(IsDone(game, "introduction-to-fame", "open-a-new-building-spot-in-the-fort", new PlaceOpened(new(0, 0))));
        Assert.True(IsDone(game, "the-first-gift", "choose-a-faction-to-send-gifts-to", new TilePainted(new("embassy"), 0, game.Now.Defs<Recipe>().First(recipe => recipe.Building == new Key<BuildingKind>("embassy")).Key)));
        Assert.False(IsDone(game, "production-tiles", "swap-a-production-tile-with-another", new TilePainted(new("embassy"), 0, game.Now.Defs<Recipe>()[0].Key)));
    }

    /// <summary>A step that asks about a fact and is written without it would wait for ever: nothing calls it.</summary>
    [Fact]
    public void EveryStepThatAsksAboutADeedIsCalledByIt()
    {
        TestGame game = New();
        Assert.Contains("FightEnded", game.Now.Def(new Key<Goal>("well-prepared")).Steps.First(step => step.Name == "hit-an-enemy-with-its-weak-element").When.AwaitedFacts());
    }

    [Fact]
    public void AWeekOfAFullFortGoesIntoTheGoals()
    {
        TestGame game = FullFort.New();
        FullFort.PlanTheHardest(game);
        Seq<Fact> week = game.Must(new EndWeek());
        foreach ((string goal, string step) in new[] { ("the-first-quest", "end-the-week-to-send-the-squad"), ("the-first-contract", "complete-a-contract-for-a-client"), ("more-contracts", "complete-a-contract-for-goods"),
            ("the-first-vacation", "have-a-merc-on-vacation-for-a-week"), ("more-production", "make-a-good-out-of-another-good") })
            Assert.True(IsDone(game, goal, step) || week.Any(fact => IsDone(game, goal, step, fact)), $"{goal}: {step}");
        Find[] found = [new(new(1), FindKind.Recruit, Stars(3), default!, 1), new(new(2), FindKind.Relic, Stars(5), default!, 1)];
        Assert.True(IsDone(game, "the-first-recruit", "reveal-a-recruit-in-fortune", new Opened([.. found])));
        Assert.True(IsDone(game, "five-stars", "reveal-a-5-relic", new Opened([.. found])));
        // The recruit isn't the one with five.
        Assert.False(IsDone(game, "five-stars", "reveal-a-5-recruit", new Opened([.. found])));
    }

    [Fact]
    public void AContractCountsForWhatItAskedFor()
    {
        TestGame game = New();
        SideQuestDone lent = new(new(new(1), Board.GoodsAndLoans, new AsksLoan(new("nature"), 3, Share.All), Week: 1, LastWeek: 5, Telling: 1), Much(10));
        Assert.True(IsDone(game, "more-contracts", "lend-a-merc-to-a-client-for-a-week", lent));
        Assert.False(IsDone(game, "more-contracts", "complete-a-contract-for-goods", lent));
    }

    [Theory]
    [InlineData(Standing.Merc, true)]
    [InlineData(Standing.Thrall, false)]
    public void TheVacationIsAMercs(Standing standing, bool isDone)
    {
        TestGame game = New();
        Assert.Equal(isDone, IsDone(game, "the-first-vacation", "have-a-merc-on-vacation-for-a-week", new WasOnVacation(game.JoinsPlain(standing, "melee", 5), 1)));
    }

    /// <summary>Of all kinds together, and in any season: whoever is late can still do it in winter (point 4779).</summary>
    [Fact]
    public void FoodOfEveryKindCountsForTheWinter()
    {
        TestGame game = New(Kitchen);
        game.Hold([.. game.Now.Defs<Good>().Where(good => good.IsFood).Select(good => (good.Key.Name, 0.0)), ("vegetables", 20), ("gruel", 9.9)]);
        Assert.False(IsDone(game, "the-first-winter", "store-30-food"));
        game.Hold(("gruel", 10));
        Assert.True(IsDone(game, "the-first-winter", "store-30-food"));
    }

    [Theory]
    [InlineData(0, 0, true)]
    [InlineData(0, 1, false)]
    [InlineData(1, 0, false)] // it wasn't here yet in the first week of winter
    public void AWinterWithoutHungerIsToldAsItEnds(int weeksMissed, int hungry, bool isDone)
    {
        TestGame game = New();
        while (game.Now.SeasonOf(game.Now.Week()).Key.Name != "winter") game.NextWeek();
        for (int week = 0; week < 4; week++)
        {
            if (week >= weeksMissed) game.Do(RecordsModule.CloseWeek);
            if (week == 2) game.Do(change => change.Put(RecordState.Weeks, change.Now.Week(), change.Now.InBrief(change.Now.Week())! with { Hungry = hungry }));
            Assert.False(IsDone(game, "the-first-winter", "get-through-winter-with-nobody-hungry", new SeasonTurned(new("winter"), 1)));
            game.NextWeek();
        }
        Assert.Equal(isDone, IsDone(game, "the-first-winter", "get-through-winter-with-nobody-hungry", new SeasonTurned(new("spring"), 2)));
    }

    private static bool IsDone(TestGame game, string goal, string step, Fact? told = null) => IsDone(game.Now, game.Now.Def(new Key<Goal>(goal)).Steps.Single(one => one.Name == step), told);

    private static bool IsDone(Reading reading, GoalStep step, Fact? told) => reading.WhoeverFits(step.When, told is null ? Cast.Nobody : Cast.Of(told)).Any();
}
