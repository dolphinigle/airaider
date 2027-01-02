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
        PrestigePageView page = Company.New().Now.PrestigePage();
        RungView[] steps = [.. page.Tiers.SelectMany(tier => tier.Rungs)];
        Assert.Equal(Company.New().Now.Rungs().Count, steps.Length);
        Assert.Equal(steps.Select(step => step.At).Order(), steps.Select(step => step.At));
        Assert.Equal(page.Tiers.Select(tier => tier.Order).Order(), page.Tiers.Select(tier => tier.Order));
        Assert.All(page.Tiers, tier => Assert.NotEmpty(tier.Rungs));
        Assert.All(steps, step => Assert.True(step.Gives.Count + step.Opens.Count > 0 || step.Manpower > Amount.Zero, step.Key.Name));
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
        Assert.Contains(tier.Who, one => one.Unit == librarian);
        Assert.All(tier.Begun, key => Assert.True(game.Now.PrestigePage().Tiers.First(one => one.Key == key) is { Week: not null }));
        // The two sheets go on from each other, from what there was to what there is.
        Assert.Equal((before, game.Now.ManpowerLimit().Total), ((reached.Small?.Manpower ?? tier.Manpower)!.Value.From, (tier.Manpower ?? reached.Small?.Manpower)!.Value.To));

        game.Must(new EndWeek());
        Assert.Null(game.Now.StepsReached());
    }
}
