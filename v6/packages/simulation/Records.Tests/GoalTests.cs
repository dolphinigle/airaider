using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Modules;
using Misfits.Needs;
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
        game.Must(new BeginCompany());
        Assert.Empty(game.Now.Defs<Goal>().SelectMany(goal => goal.Steps.Where(step => IsDone(game.Now, step, told: null)).Select(step => $"{goal.Key}: {step.Name}")));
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
        Assert.False(IsDone(game, "introduction-to-morale", "get-a-merc-to-level-4"));
        game.Knows(ann, "melee", 4);
        Assert.True(IsDone(game, "introduction-to-morale", "get-a-merc-to-level-4"));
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
        Assert.True(IsDone(game, "introduction-to-building", "build-something-in-a-new-spot", new BuildingBuilt(Farm, new(0, -1))));
        Assert.False(IsDone(game, "introduction-to-building", "build-something-in-a-new-spot", new BuildingBuilt(Farm, new(0, 0))));
        Assert.True(IsDone(game, "the-first-gift", "choose-a-faction-to-send-gifts-to", new TilePainted(new("embassy"), 0, game.Now.Defs<Recipe>().First(recipe => recipe.Building == new Key<BuildingKind>("embassy")).Key)));
        Assert.False(IsDone(game, "introduction-to-production", "swap-a-production-tile-with-another", new TilePainted(new("embassy"), 0, game.Now.Defs<Recipe>()[0].Key)));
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

    [Theory]
    [InlineData("autumn", 1.0, true)]
    [InlineData("autumn", 0.99, false)]
    [InlineData("summer", 1.0, false)] // nobody asks yet
    public void EnoughFoodIsWhatAllEatInAsManyWeeksAsWinterHas(string season, double share, bool isDone)
    {
        TestGame game = New(Kitchen);
        foreach (int _ in Enumerable.Range(0, 5)) game.Joins(Standing.Merc, "melee");
        while (game.Now.SeasonOf(game.Now.Week()).Key.Name != season) game.NextWeek();
        Key<Good>[] food = [.. game.Now.Defs<Good>().Where(good => good.IsFood).Select(good => good.Key)];
        game.Hold([.. food.Select(good => (good.Name, 0.0)), ("gruel", 1000)]);
        Amount eaten = food.Aggregate(Amount.Zero, (sum, good) => sum + game.Now.DemandFor(good).Wanted);
        Assert.True(eaten > Amount.Zero);
        // What isn't cooked yet counts too.
        double enough = eaten.Hundredths / 100.0 * game.Now.Def(new Key<Season>("winter")).Weeks * share;
        game.Hold(("gruel", enough));
        Assert.Equal(isDone, IsDone(game, "the-first-winter", "store-enough-food-before-winter"));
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
