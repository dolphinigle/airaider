using Misfits.Captives;
using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Trade;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

/// <summary>The captive list: the newest first, who leaves when the week ends, and what can become of one.</summary>
public sealed class CaptiveListTests
{
    private static readonly Key<BuildingKind>[] All = [new("prison"), new("broker-s-hall"), new("captive-market"), new("training-pit")];

    [Fact]
    public void TheNewestStandOnTop()
    {
        TestGame game = New(All);
        Id<Unit> ann = game.Joins(Standing.Captive), bob = game.Joins(Standing.Captive);
        Assert.Equal(game.Now.NewestCaptives(), game.Now.CaptivesView().Captives.Select(one => one.Who.Unit));
        game.Do(change => change.MoveObedience(ann, change.Now.ObedienceNeeded(ann)));
        Assert.Equal([bob, ann], game.Now.CaptivesView().Captives.Select(one => one.Who.Unit).OrderByDescending(unit => unit));
    }

    [Fact]
    public void TheFootTellsWhoLeavesAndForHowMuch()
    {
        TestGame game = New(All);
        Id<Unit> ann = game.Joins(Standing.Captive), bob = game.Joins(Standing.Captive);
        game.Do(change => change.MoveObedience(ann, change.Now.ObedienceNeeded(ann)));
        Assert.Empty(game.Now.CaptivesView().Leaving);
        game.Must(Of(ann).Sale.Does);
        game.Must(game.Now.CaptiveDeeds(Of(bob)).Free);
        Assert.Equal([ann, bob], game.Now.CaptivesView().Leaving.Select(face => face.Unit).Order());
        Assert.Equal(game.Now.PriceOf(ann), game.Now.CaptivesView().Gold);
        CaptiveDeedsView free = game.Now.CaptiveDeeds(Of(bob));
        Assert.True(free.GoesFree);
        game.Must(free.Free);
        Assert.Equal([ann], game.Now.CaptivesView().Leaving.Select(face => face.Unit));

        ObeyingView Of(Id<Unit> unit) => game.Now.CaptivesView().Captives.First(one => one.Who.Unit == unit);
    }

    [Fact]
    public void WhoObeysThisWeekIsSoldInIt()
    {
        TestGame game = New(All);
        Id<Unit> ann = game.Joins(Standing.Captive);
        game.Must(new GiveJob(game.JoinsPlain(Standing.Merc, "intimidation", 5), new(new("broker-s-hall"), "handler")));
        game.Do(change => change.MoveObedience(ann, change.Now.ObedienceNeeded(ann) - new Amount(1)));
        ObeyingView now = Assert.Single(game.Now.CaptivesView().Captives);
        Assert.Equal((false, 1, false), (now.IsTrained, now.Weeks, now.SoldNow));
        game.Must(now.Sale.Does);
        Assert.Equal(ann, Assert.Single(game.Now.CaptivesView().Leaving).Unit);
        foreach (Step step in (Step[])[.. game.Now.Run(), CaptivesModule.TrainCaptives, TradeModule.SalesDone]) game.Do(step);
        Assert.Empty(game.Now.Captives());
    }

    [Fact]
    public void WhatTheyCouldBecomeComesWithItsWeeksOrWhyNot()
    {
        TestGame game = New(All);
        game.Joins(Standing.Captive);
        CaptiveDeedsView alone = Deeds();
        Assert.Equal((null, null), (alone.Thrall.Weeks, alone.Merc.Weeks));
        Assert.NotNull(alone.Thrall.WhyNot);
        game.JoinsPlain(Standing.Merc, "intimidation", 8);
        Assert.Contains(new[] { Deeds().Thrall, Deeds().Merc }, one => one is { Weeks: > 0, WhyNot: null });

        CaptiveDeedsView Deeds() => game.Now.CaptiveDeeds(Assert.Single(game.Now.CaptivesView().Captives));
    }
}
