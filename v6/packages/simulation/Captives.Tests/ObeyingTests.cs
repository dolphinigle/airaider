using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Week;
using Misfits.Work;
using Xunit;
using static Misfits.Captives.Tests.CaptiveGame;
using static Misfits.TestCompany.Company;

namespace Misfits.Captives.Tests;

public sealed class ObeyingTests
{
    [Theory]
    [InlineData(1, 5, 0.5)]
    [InlineData(3, 300, 30)]
    [InlineData(5, 15_000, 1_500)]
    public void TheirBestStarSetsPriceAndNeed(double star, double price, double needs)
    {
        TestGame game = New();
        Id<Unit> ann = game.Captive(star);
        Assert.Equal((Much(price), Much(needs)), (game.Now.PriceOf(ann), game.Now.ObedienceNeeded(ann)));
    }

    [Fact]
    public void WhatOneDoesNotNeedGoesOnToTheNext()
    {
        TestGame game = New(Classroom);
        Id<Unit> ann = game.Captive(2), bob = game.Captive(3);
        game.HasDone(ann, 4);
        game.HasDone(bob, 10);
        Amount work = game.Teaches(6);
        Assert.True(work > Much(1));
        Assert.Equal([new(ann, Much(1), Much(1), 1), new(bob, Much(20), work - Much(1), (int)Math.Ceiling(21.0 * 100 / work.Hundredths))], game.Now.TrainingRow());

        Seq<Fact> told = game.Must(new EndWeek());
        Assert.Equal(ann, Assert.Single(told.OfType<CaptiveTrained>()).Captive);
        Assert.Equal((Much(5), Much(9) + work), (game.Now.ObedienceOf(ann), game.Now.ObedienceOf(bob)));
        Assert.True(game.Now.IsTrained(ann));
        Assert.Equal([bob], game.Row());
    }

    [Fact]
    public void ThoseAskedForThenThosePutFirstThenWhoHasLeastLeft()
    {
        TestGame game = New(Prison, Classroom);
        Id<Unit> dear = game.Captive(3), late = game.Captive(2.5), cheap = game.Captive(2), again = game.Captive(2), sold = game.Captive(3.5), next = game.Captive(4);
        game.HasDone(late, 7);
        // Five left of each of the three: the cheaper first, then who was here first.
        Assert.Equal([cheap, again, late, dear, sold, next], game.Row());
        game.Must(new TrainFirst(dear));
        game.Must(new TrainFirst(late));
        game.Do(change => change.TrainForBuyer(sold, 0));
        game.Do(change => change.TrainForBuyer(next, 0));
        Assert.Equal([next, sold, late, dear, cheap, again], game.Row());
        game.Do(change => change.StopForBuyer(next));
        game.Must(new TrainFirst(late));
        Assert.Equal([sold, dear, cheap, again, late, next], game.Row());
    }

    [Fact]
    public void WhoIsMarkedIsLeftOutUntilTheyArePutFirst()
    {
        TestGame game = New(Classroom);
        Id<Unit> ann = game.Captive(2);
        game.Must(new SetMark(ann, Mark.DontTrain));
        Assert.Empty(game.Row());
        Assert.Equal(NotTrained.Marked, game.Now.WhyNotTrained(ann));
        game.Must(new TrainFirst(ann));
        Assert.Equal((Mark.Train, NotTrained.No, true), (game.Now.MarkOf(ann), game.Now.WhyNotTrained(ann), game.Now.IsPutFirst(ann)));
    }

    [Fact]
    public void NobodyWorksOnItSoNobodyKnowsWhen()
    {
        TestGame game = New(Classroom);
        Id<Unit> ann = game.Captive(3);
        Assert.Null(game.Now.WeeksIfFirst(ann));
        Assert.Null(Assert.Single(game.Now.TrainingRow()).Weeks);
        Amount work = game.Teaches(6);
        Assert.Equal((int)Math.Ceiling(3000.0 / work.Hundredths), game.Now.WeeksIfFirst(ann));
    }

    [Fact]
    public void AnEventMovesItButNotPastItsEnds()
    {
        TestGame game = New();
        Id<Unit> ann = game.Captive(2);
        game.HasDone(ann, -3);
        Assert.Equal(Amount.Zero, game.Now.ObedienceOf(ann));
        game.HasDone(ann, 80);
        Assert.Equal(Much(5), game.Now.ObedienceOf(ann));
        Assert.Equal("captives/obeys", game.Refused(new TrainFirst(ann)));
    }

    [Fact]
    public void WithAHigherStarTheyNeedMoreAndKeepWhatWasDone()
    {
        TestGame game = New();
        Id<Unit> ann = game.Captive(2);
        game.HasDone(ann, 5);
        game.Knows(ann, "cooking", 1);
        Assert.Equal((Much(5), false), (game.Now.ObedienceOf(ann), game.Now.IsTrained(ann)));
    }

    [Fact]
    public void NothingCanBeDoneWithWhoeverIsOnTheRun()
    {
        TestGame game = New(Classroom, Yard);
        Id<Unit> ann = game.Captive(2), tor = game.Torturer(6);
        game.Do(change => change.SetDuty(ann, new(DutyKind.Escaped)));
        foreach (Command command in new Command[] { new SetMark(ann, Mark.DontTrain), new TrainFirst(ann), new Convert(ann, Standing.Thrall, tor) }) Assert.Equal("work/on-the-run", game.Refused(command));
        Assert.Equal(NotTrained.OnTheRun, game.Now.WhyNotTrained(ann));
        Assert.Empty(game.Row());
    }

    [Fact]
    public void APrisonStaysWhileItsPensAreNeeded()
    {
        TestGame game = New(Prison);
        Assert.Equal((8, 8), (game.Now.AllPens(), game.Now.FreePens()));
        for (int captive = 0; captive < 5; captive++) game.Captive(1);
        Spot one = game.Now.RoomsOf(Prison)[0];
        Assert.Equal((3, "captives/pens-in-use"), (game.Now.FreePens(), game.Refused(new Demolish(one))));
        game.Do(change => change.Leave(game.Now.Captives()[0], Departure.LetGo));
        game.Must(new Demolish(one));
        Assert.Equal(0, game.Now.FreePens());
    }

    [Fact]
    public void ListsBeginWithTheNewestThenTheDearest()
    {
        TestGame game = New();
        Id<Unit> old = game.Captive(4);
        game.Must(new EndWeek());
        Id<Unit> cheap = game.Captive(1), dear = game.Captive(3);
        Assert.Equal([dear, cheap, old], game.Now.NewestCaptives());
    }
}
