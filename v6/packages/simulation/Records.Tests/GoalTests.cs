using Misfits.Captives;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Modules;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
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
        Assert.True(IsDone(game, "introduction-to-production", "build-another-production-building"));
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

    [Fact]
    public void AWeekOfAFullFortGoesIntoTheGoals()
    {
        TestGame game = FullFort.New();
        FullFort.PlanTheHardest(game);
        Seq<Fact> week = game.Must(new EndWeek());
        foreach ((string goal, string step) in new[] { ("the-first-quest", "end-the-week-to-send-the-squad"), ("the-first-contract", "complete-a-contract-for-a-client"), ("more-contracts", "complete-a-contract-for-goods"),
            ("more-contracts", "lend-a-merc-to-a-client-for-a-week"), ("the-first-vacation", "have-a-merc-on-vacation-for-a-week"), ("introduction-to-production", "make-a-good-out-of-another-good") })
            Assert.True(IsDone(game, goal, step) || week.Any(fact => IsDone(game, goal, step, fact)), $"{goal}: {step}");
        Find[] found = [new(new(1), FindKind.Recruit, Stars(3), default!, 1), new(new(2), FindKind.Relic, Stars(5), default!, 1)];
        Assert.True(IsDone(game, "introduction-to-fortune", "reveal-a-recruit-in-fortune", new Opened([.. found])));
        Assert.True(IsDone(game, "five-stars", "reveal-a-5-relic", new Opened([.. found])));
        // The recruit isn't the one with five.
        Assert.False(IsDone(game, "five-stars", "reveal-a-5-recruit", new Opened([.. found])));
    }

    private static bool IsDone(TestGame game, string goal, string step, Fact? told = null) => IsDone(game.Now, game.Now.Def(new Key<Goal>(goal)).Steps.Single(one => one.Name == step), told);

    private static bool IsDone(Reading reading, GoalStep step, Fact? told) =>
        reading.Casts(step.When, told is null ? Cast.Nobody : Cast.Of(told), step.When.Any(one => one is StandingIs) ? [UnitsModule.A] : []).Any();
}
