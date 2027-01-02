using Misfits.Core;
using Misfits.Fort;
using Misfits.Prestige;
using Misfits.Records;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Week;
using Misfits.Work;
using Xunit;

namespace Misfits.Views.Tests;

/// <summary>The Prestige menu, and what the report and the new tier show of a week.</summary>
public sealed class PrestigePageTests
{
    private static readonly Key<BuildingKind> Library = new("library"), Gate = new("gate");

    [Fact]
    public void EveryStepStandsOnOneTierInItsOrder()
    {
        TestGame game = Company.New();
        Reaches(game, game.Now.Tiers()[^1]);
        PrestigePageView page = game.Now.PrestigePage();
        RungView[] steps = [.. page.Tiers.SelectMany(tier => tier.Rungs)];
        Assert.Equal(game.Now.Rungs().Count, steps.Length);
        Assert.Equal(steps.Select(step => step.At).Order(), steps.Select(step => step.At));
        Assert.Equal(page.Tiers.Select(tier => tier.Order).Order(), page.Tiers.Select(tier => tier.Order));
        Assert.All(page.Tiers, tier => Assert.NotEmpty(tier.Rungs));
        Assert.All(steps, step => Assert.True(step.Gives.Count + step.Opens.Count > 0 || step.Manpower > Amount.Zero, step.Key.Name));
    }

    /// <summary>What comes after the next tier nobody is told (D-1103 point 4813).</summary>
    [Fact]
    public void TheWallEndsWithTheNextTier()
    {
        TestGame game = Company.New();
        Assert.Equal([1, 2], game.Now.PrestigePage().Tiers.Select(tier => tier.Order));
        Tier third = game.Now.Tiers().First(tier => tier.Order == 3);
        Reaches(game, third);
        Assert.Equal([1, 2, 3, 4], game.Now.PrestigePage().Tiers.Select(tier => tier.Order));
    }

    private static void Reaches(TestGame game, Tier tier) => game.Do(change => change.HasReached((int)(change.Now.Def(tier.From!.Value).At.Hundredths / 100)));

    /// <summary>What a step opens is named, never counted (D-1103 point 4721).</summary>
    [Theory]
    [InlineData(10, "farm", "work-yard", "Prestige")]
    [InlineData(15, "Morale")]
    [InlineData(22, "inn", "Workshops", "Gatherers")]
    [InlineData(77, "prison", "training-ground", "Captives", "gate")]
    [InlineData(271, "holiday-room", "love")]
    public void AStepNamesWhatItOpens(int at, params string[] opens)
    {
        TestGame game = Company.New();
        Reaches(game, game.Now.Tiers()[^1]);
        RungView step = game.Now.PrestigePage().Tiers.SelectMany(tier => tier.Rungs).Single(rung => rung.At == Amount.Of(at));
        Assert.Equal(opens, step.Opens.Select(one => one.Building?.Name ?? one.Group?.ToString() ?? "love"));
        Assert.All(step.Opens, one => Assert.Equal(one.Group is not null, one.All.Count > 0));
    }

    /// <summary>In a fort with everything there are as many sums as in the top bar.</summary>
    [Fact]
    public void WhatIsUsedAddsUp()
    {
        Reading game = FullFort.New().Now;
        PrestigePageView page = game.PrestigePage();
        Assert.Equal(game.Held(Holdings.Prestige), page.Held);
        Assert.Equal(page.InUse, Sum(page.Used));
        Assert.Equal(page.Held - page.InUse, page.Free);
        Assert.Equal(page.Earned.OrderByDescending(one => one.HowMuch).Select(one => one.HowMuch), page.Earned.Select(one => one.HowMuch));
        Assert.Contains(page.Earned, one => one.Building == Gate);

        static Amount Sum(Seq<PrestigeThere> all) => all.Aggregate(Amount.Zero, (sum, one) => sum + one.HowMuch);
    }

    [Fact]
    public void AWeekShowsItsSmallStepsAndItsHighestTier()
    {
        TestGame game = Company.New(Library);
        game.Do(change => change.BeginGoals([]));
        Id<Unit> librarian = game.JoinsPlain(Standing.Merc, "lore", 1);
        game.Must(new GiveJob(librarian, new(Library, "librarian")));
        game.Knows(librarian, "lore", 12);
        Assert.Null(game.Now.StepsReached());
        Amount before = game.Now.ManpowerLimit().Total;
        Seq<Fact> told = game.Must(new EndWeek());

        StepsReached reached = game.Now.StepsReached()!;
        NewTier tier = reached.Tier!;
        Assert.Equal(told.OfType<TierReached>().Select(one => one.Tier), tier.Begun);
        Assert.Equal(tier.Begun[^1], tier.Key);
        Assert.Equal(game.Now.PrestigePage().Tiers[game.Now.PrestigePage().Now!.Value].Key, tier.Key);
        Assert.Equal(game.Now.PrestigePage().Tiers.Where(one => tier.Begun.Contains(one.Key)).SelectMany(one => one.Rungs[0].Opens), tier.Opens);
        Assert.Contains(tier.Who, one => one.Unit == librarian);
        Assert.All(tier.Begun, key => Assert.True(game.Now.PrestigePage().Tiers.First(one => one.Key == key) is { Week: not null }));
        // The two sheets go on from each other, from what there was to what there is.
        Assert.Equal((before, game.Now.ManpowerLimit().Total), ((reached.Small?.Manpower ?? tier.Manpower)!.Value.From, (tier.Manpower ?? reached.Small?.Manpower)!.Value.To));

        game.Must(new EndWeek());
        Assert.Null(game.Now.StepsReached());
    }

    /// <summary>Its parts, and what it counts, are all there is of it; each is rounded by itself.</summary>
    [Fact]
    public void ABuildingsPrestigeComesFromItsParts()
    {
        Reading game = FullFort.New().Now;
        Key<BuildingKind>[] all = [.. game.Able<EarnsPrestige>().Select(able => able.Building.Kind)];
        Assert.Equal(10, all.Length);
        foreach (Key<BuildingKind> building in all)
        {
            FameView fame = game.FameView(building)!;
            Amount sum = fame.Parts.Aggregate(fame.Own.Gives, (sum, part) => sum + part.Gives);
            Assert.InRange(sum - fame.Gives, Amount.Of(-1), Amount.Of(1));
            Assert.DoesNotContain(fame.Parts, part => part.Name == fame.Own.Says);
        }
        Assert.Null(game.FameView(Gate));
    }

    [Fact]
    public void TheGateShowsWhatEachOfItsTiersGives()
    {
        TestGame game = Company.New(Library);
        Seq<GateTierView> gate = game.Now.GateView(Gate, game.Now.UpgradesView(Gate))!;
        Assert.Equal((1, Amount.Of(10)), (gate.Single(tier => tier.IsNow).Tier.Tier, gate[0].Prestige));
        Assert.Equal((UpgradeState.Waits, "prestige/opens-at", null), (gate[1].Tier.Raise!.State, gate[1].Tier.Raise!.WhyNot?.Key, gate[1].Tier.Raise!.BuysMissing));
        game.Do(change => change.MayBeRaised(Gate));
        Assert.Equal(UpgradeState.Short, game.Now.GateView(Gate, game.Now.UpgradesView(Gate))![1].Tier.Raise!.State);
        Assert.Null(game.Now.GateView(Library, game.Now.UpgradesView(Library)));
    }
}
