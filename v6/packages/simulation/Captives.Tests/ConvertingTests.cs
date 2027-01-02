using Misfits.Core;
using Misfits.Needs;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Training;
using Misfits.Units;
using Misfits.Week;
using Misfits.Work;
using Xunit;
using static Misfits.Captives.Tests.CaptiveGame;
using static Misfits.TestCompany.Company;

namespace Misfits.Captives.Tests;

public sealed class ConvertingTests
{
    private static readonly Role<Id<Unit>> A = new("A");

    [Fact]
    public void OneBecomesAThrallAndAnotherAMercInTheSameWeek()
    {
        TestGame game = New(Hall, Yard);
        Id<Unit> ann = game.Captive(3), bob = game.Captive(3), tor = game.Torturer(6), lea = game.Leader(6);
        game.HasDone(ann, 12);
        game.Must(new Convert(ann, Standing.Thrall, tor));
        game.Must(new Convert(bob, Standing.Merc, lea));
        Assert.Equal((Yard, Hall), (game.Now.LessonOf(ann)!.Building, game.Now.LessonOf(bob)!.Building));
        Assert.Equal(NotTrained.Converting, game.Now.WhyNotTrained(ann));

        // Level 6 in a bare building gets 3.50 done: not the 3.92 of somebody who has what they should have by then, so the row of level 5.
        Assert.Equal((Much(3.5), 22), (game.Now.AftermathFor(ann, Standing.Thrall, tor).Work, game.Now.AftermathFor(ann, Standing.Thrall, tor).Weeks));
        Seq<Fact> told = game.Must(new EndWeek());
        Assert.Equal([new(ann, Standing.Thrall, tor, 22), new(bob, Standing.Merc, lea, 22)], told.OfType<Converted>());
        Assert.DoesNotContain(told, fact => fact is LessonStopped);
        Assert.Equal((Standing.Thrall, Standing.Merc), (game.Now.Unit(ann).Standing, game.Now.Unit(bob).Standing));
        Assert.NotNull(game.Now.Unit(ann).Disposition);
        Assert.Equal((3, 1), (game.Now.FreeBeds(Standing.Thrall), game.Now.FreeBeds(Standing.Merc)));
        Assert.Equal((Amount.Zero, 4), (game.Now.ObedienceOf(ann), game.Now.FreePens()));
        Assert.All([ann, bob, tor, lea], unit => Assert.Null(game.Now.LessonOf(unit)));
        Assert.False(game.Now.IsAway(ann));
    }

    [Fact]
    public void WhoForgetsHowDoesNotConvertThem()
    {
        TestGame game = New(Hall, Yard);
        Id<Unit> ann = game.Captive(3), lea = game.JoinsPlain(Standing.Merc, "melee", 6);
        game.Learns(lea, "leadership", 6);
        game.Must(new Convert(ann, Standing.Merc, lea));
        game.Do(change => change.ForgetSkill(lea, new("leadership")));
        Assert.Empty(game.Must(new EndWeek()).OfType<Converted>());
        Assert.Equal(Standing.Captive, game.Now.Unit(ann).Standing);
    }

    [Theory]
    [InlineData(3, 392, 20)]
    [InlineData(3, 391, 22)]
    [InlineData(1, 1, 8)]
    [InlineData(5, 99_999, 16)]
    [InlineData(4.5, 785, 38)]
    public void TheTeachersWorkAndTheirStarSetTheWeeks(double star, long work, int weeks)
    {
        TestGame game = New();
        Assert.Equal(weeks, Converting.AftermathOf(game.Now, game.Captive(star), Standing.Merc, new Amount(work)).Weeks);
    }

    [Theory]
    [InlineData("stubborn", Standing.Merc, 30, 0.5, 0.5)]
    [InlineData("humble", Standing.Merc, 15, 0.5, 0.5)]
    [InlineData("humble", Standing.Thrall, 10, 0.5, 0.5)]
    [InlineData("lazy", Standing.Merc, 20, 0.75, 0.5)]
    [InlineData("lazy deceitful", Standing.Thrall, 20, 0.9375, 0.5)]
    [InlineData("calm", Standing.Merc, 20, 0.5, 0.25)]
    [InlineData("craven", Standing.Merc, 20, 0.5, 0.625)]
    [InlineData("craven", Standing.Thrall, 20, 0.5, 0.25)]
    [InlineData("lazy deceitful reckless", Standing.Merc, 20, 1, 0.5)]
    public void TraitsChangeIt(string traits, Standing becomes, int weeks, double work, double mood)
    {
        TestGame game = New();
        string[] theirs = traits.Split(' ');
        Aftermath after = Converting.AftermathOf(game.Now, game.Captive(3, [.. theirs, "greedy"]), becomes, Much(3.92));
        Assert.Equal((weeks, work, mood, theirs.Length), (after.Weeks, Lost(after.WorkLost), Lost(after.MoodLost), after.Traits.Count));
    }

    [Fact]
    public void OnlyWithRoomForThemAndSomebodyWhoCanDoIt()
    {
        TestGame game = New();
        Id<Unit> ann = game.Captive(2), bob = game.Captive(2), cid = game.Captive(2), tor = game.Torturer(6), other = game.Torturer(6), thrall = game.JoinsPlain(Standing.Thrall, "intimidation", 9), lore = game.JoinsPlain(Standing.Merc, "lore", 6);
        Assert.Equal("fort/not-built", game.Refused(new Convert(ann, Standing.Thrall, tor)));
        game.Do(change => change.Build(Yard));
        Assert.Equal("captives/only-mercs", game.Refused(new Convert(ann, Standing.Thrall, thrall)));
        Assert.Equal("training/lacks-skill", game.Refused(new Convert(ann, Standing.Thrall, lore)));
        Assert.Equal("captives/no-captive", game.Refused(new Convert(thrall, Standing.Thrall, tor)));
        game.Do(change => change.TrainForBuyer(cid, 0));
        Assert.Equal("captives/for-a-buyer", game.Refused(new Convert(cid, Standing.Thrall, tor)));
        game.Must(new Convert(ann, Standing.Thrall, tor));
        Assert.Equal("training/one-at-a-time", game.Refused(new Convert(bob, Standing.Thrall, other)));
        Assert.Equal("training/in-a-lesson", game.Refused(new TrainFirst(ann)));
    }

    [Fact]
    public void NobodyLeavesAndBecomesOneOfUsInTheSameWeek()
    {
        TestGame game = New(Yard);
        Id<Unit> ann = game.Captive(2), tor = game.Torturer(6), thrall = game.JoinsPlain(Standing.Thrall, "lore", 1);
        game.Must(new LetGo(ann));
        Assert.Equal("units/leaves-already", game.Refused(new Convert(ann, Standing.Thrall, tor)));
        game.Must(new Stay(ann));
        game.Must(new Convert(ann, Standing.Thrall, tor));
        Assert.Equal("training/in-a-lesson", game.Refused(new LetGo(ann)));
        game.Must(new Dismiss(thrall));
        Assert.Equal("units/leaves-already", game.Refused(new SendToPens(thrall)));
    }

    [Fact]
    public void ItHoldsACellUntilItIsStopped()
    {
        TestGame game = New(Yard);
        Id<Unit> ann = game.Captive(2), tor = game.Torturer(6), other = game.Torturer(4);
        for (int thrall = 0; thrall < 3; thrall++) game.JoinsPlain(Standing.Thrall, "lore", 1);
        Assert.Equal(1, game.Now.FreeBeds(Standing.Thrall));
        game.Must(new Convert(ann, Standing.Thrall, tor));
        Assert.Equal(0, game.Now.FreeBeds(Standing.Thrall));
        // Their own cell is no hindrance to another teacher.
        game.Must(new ChangeTeacher(game.Now.LessonOf(ann)!.Id, other));
        game.Must(new StopLesson(game.Now.LessonOf(ann)!.Id));
        Assert.Equal(1, game.Now.FreeBeds(Standing.Thrall));
        game.JoinsPlain(Standing.Thrall, "lore", 1);
        Assert.Equal("captives/no-cell", game.Refused(new Convert(ann, Standing.Thrall, tor)));
    }

    [Fact]
    public void AnotherMayTakeTheirPlaceAndTheirCell()
    {
        TestGame game = New(Yard);
        Id<Unit> ann = game.Captive(2), bob = game.Captive(2), tor = game.Torturer(6), other = game.Torturer(4);
        for (int thrall = 0; thrall < 3; thrall++) game.JoinsPlain(Standing.Thrall, "lore", 1);
        Become toThrall = new(Standing.Thrall);
        Assert.Empty(game.Now.CouldStopFor(bob, toThrall));
        game.Must(new Convert(ann, Standing.Thrall, tor));
        Lesson first = game.Now.LessonOf(ann)!;
        // A child who came home waits for the next cell that is free.
        game.JoinsPlain(Standing.Thrall, "lore", 1);
        Assert.Equal([first], game.Now.CouldStopFor(bob, toThrall));
        // The list stays, though there is no cell for anybody; her own teacher is in hers alone.
        Assert.Equal([other], game.Now.CouldConvert(bob, Standing.Thrall).Select(one => one.Teacher));
        Assert.Equal([tor, other], game.Now.CouldConvert(ann, Standing.Thrall).Select(one => one.Teacher));

        Seq<Fact> facts = game.Must(new Convert(bob, Standing.Thrall, tor) { InsteadOf = first.Id });
        Assert.Equal(first, Assert.Single(facts.OfType<LessonStopped>()).Lesson);
        Assert.Equal((null, bob), (game.Now.LessonOf(ann), game.Now.LessonOf(tor)!.Pupil));
        game.Must(new EndWeek());
        Assert.Equal((Standing.Captive, Standing.Thrall), (game.Now.Unit(ann).Standing, game.Now.Unit(bob).Standing));
        Assert.Single(game.Now.WithoutBed(Standing.Thrall));
    }

    [Fact]
    public void WhoWasToBeAMercMayBecomeAThrallInstead()
    {
        TestGame game = New(Hall, Yard);
        Id<Unit> ann = game.Captive(2), lea = game.Leader(6), tor = game.Torturer(6);
        (int beds, int cells) = (game.Now.FreeBeds(Standing.Merc), game.Now.FreeBeds(Standing.Thrall));
        game.Must(new Convert(ann, Standing.Merc, lea));
        game.Must(new Convert(ann, Standing.Thrall, tor) { InsteadOf = game.Now.LessonOf(ann)!.Id });
        Assert.Equal((beds, cells - 1), (game.Now.FreeBeds(Standing.Merc), game.Now.FreeBeds(Standing.Thrall)));
    }

    [Fact]
    public void ItWaitsWhileTheTeacherIsAway()
    {
        TestGame game = New(Yard);
        Id<Unit> ann = game.Captive(2), tor = game.Torturer(6);
        game.Must(new Convert(ann, Standing.Thrall, tor));
        game.Do(change => change.SetDuty(tor, new(DutyKind.OnQuest, Until: 1)));
        Assert.Empty(game.Must(new EndWeek()).OfType<Converted>());
        Assert.Equal(Standing.Captive, game.Now.Unit(ann).Standing);
        Assert.Single(game.Must(new EndWeek()).OfType<Converted>());
    }

    [Fact]
    public void WhatWasLostComesBackWeekByWeek()
    {
        TestGame game = New(Yard);
        Id<Unit> ann = game.Captive(3), tor = game.Torturer(7);
        game.Must(new Convert(ann, Standing.Thrall, tor));
        game.Must(new EndWeek());
        Recovery first = game.Now.RecoveryOf(ann)!;
        for (int week = first.Weeks; week > 0; week--)
        {
            Recovery now = game.Now.RecoveryOf(ann)!;
            Assert.Equal((week, new Share(Rounding.Divide(50_000 * week, first.Weeks))), (now.Left, now.WorkLostNow));
            Assert.Equal(Share.All - now.WorkLostNow, game.Now.WorkIn(ann, WorkYard, new("lore")).Why.Single(why => why.Why.Key == "captives/recovering").Times);
            Assert.True(game.Now.Holds([new IsRecovering(A)], Cast.Nobody.With(A, ann)));
            Seq<Fact> told = game.Must(new EndWeek());
            Assert.Equal(week == 1, told.OfType<Recovered>().Any());
        }
        Assert.Null(game.Now.RecoveryOf(ann));
        Assert.DoesNotContain(game.Now.MoodsNow(ann), mood => mood.Kind.Name == "recently-converted");
    }

    [Fact]
    public void TheMoodTakesHalfOfWhatTheirLevelNeeds()
    {
        TestGame game = New(Hall);
        Id<Unit> ann = game.Captive(3), calm = game.Captive(3, "calm"), lea = game.Leader(6);
        foreach (Id<Unit> one in new[] { ann, calm })
        {
            game.Knows(one, "lore", 5);
            game.Must(new Convert(one, Standing.Merc, lea));
            game.Must(new EndWeek());
        }
        Assert.Equal((Much(-6), Much(-3)), (Atop(ann), Atop(calm)));

        // The first has one week of 22 behind them already; points are whole.
        Amount Atop(Id<Unit> unit) => game.Now.MoodsNow(unit).Single(mood => mood.Kind.Name == "taken-prisoner").Points;
    }

    [Theory]
    [InlineData(20, 6, -4, 2, 0.05)]
    [InlineData(20, 18, 4, 22, 0.5)]
    [InlineData(20, 5, -8, null, 0)]
    public void AnEventBringsItSoonerOrLater(int weeks, int left, int by, int? then, double lost)
    {
        TestGame game = New();
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "lore", 5);
        game.Do(change => change.Put(CaptiveState.Recovery, ann, new(weeks, left, Share.Percent(50), Share.Percent(50))));
        Seq<Fact> told = game.Do(change => change.Do([new MovesRecovery(A, by)], Cast.Nobody.With(A, ann), Line.Of("test/event")));
        Assert.Equal((then, lost, then is null), (game.Now.RecoveryOf(ann)?.Left, Lost(game.Now.RecoveryOf(ann)?.WorkLostNow ?? Share.None), told.OfType<Recovered>().Any()));
    }

    /// <summary>In the last week the mood has gone already. What holds them up then brings it back, as if it had come a week before.</summary>
    [Fact]
    public void WhatHoldsThemUpInTheLastWeekWeighsOnTheirMoodToo()
    {
        Assert.Equal(AfterAnEvent(weeksLeft: 2, by: 8), AfterAnEvent(weeksLeft: 1, by: 9));

        static (int? Left, Seq<MoodNow> Moods) AfterAnEvent(int weeksLeft, int by)
        {
            TestGame game = New(Hall);
            Id<Unit> ann = game.Captive(3), lea = game.Leader(6);
            game.Knows(ann, "lore", 5);
            game.Must(new Convert(ann, Standing.Merc, lea));
            game.Must(new EndWeek());
            game.Do(change => change.MoveRecovery(ann, 3 - change.Now.RecoveryOf(ann)!.Left));
            // A whole week's end would see her leave of thirst: nobody here has anything to drink.
            while (game.Now.RecoveryOf(ann)!.Left > weeksLeft)
            {
                game.Do(CaptivesModule.ConversionsGoOn);
                game.Do(NeedsModule.SetSpirits);
                game.NextWeek();
            }
            game.Do(change => change.MoveRecovery(ann, by));
            return (game.Now.RecoveryOf(ann)?.Left, game.Now.MoodsNow(ann).Where(mood => mood.Kind.Name == "taken-prisoner").ToSeq());
        }
    }

    /// <summary>"They keep everything but their relic": retiring heals nobody of it, and nothing of it passes meanwhile.</summary>
    [Fact]
    public void WhoRetiresComesBackWithWhatWasLeftOfIt()
    {
        TestGame game = New(Hall);
        Id<Unit> ann = game.Captive(3), lea = game.Leader(6);
        game.Knows(ann, "lore", 5);
        game.Must(new Convert(ann, Standing.Merc, lea));
        game.Must(new EndWeek());
        game.Must(new EndWeek());
        (Recovery Recovery, MoodNow Mood) was = Now();
        game.Do(change => change.SetLeaving(ann, Departure.Retired));
        game.Do(UnitsModule.LeaversGo);
        // Nowhere is there a place for who has retired: a whole week's end would take her from us. Only what recovery makes of a week is asked here.
        game.Do(Recovering.GoOn);
        game.Do(Recovering.GoOn);
        Assert.DoesNotContain(game.Now.MoodsNow(ann), IsOfIt);
        game.Do(change => change.Return(ann));
        game.NextWeek();
        Assert.Equal((was.Recovery.Left, was.Mood.WeeksLeft), (Now().Recovery.Left, Now().Mood.WeeksLeft));

        (Recovery Recovery, MoodNow Mood) Now() => (game.Now.RecoveryOf(ann)!, game.Now.MoodsNow(ann).Single(IsOfIt));

        static bool IsOfIt(MoodNow mood) => mood.Kind.Name == "taken-prisoner";
    }

    [Fact]
    public void BackInThePensAndConvertedAgainAllBeginsAnew()
    {
        TestGame game = New(Yard);
        Id<Unit> ann = game.Captive(3), tor = game.Torturer(6), best = game.Torturer(12);
        game.Must(new Convert(ann, Standing.Thrall, tor));
        game.Must(new EndWeek());
        game.Must(new SendToPens(ann));
        // Until the week ends they work on, may stay after all, and have their place in the pens.
        int free = game.Now.FreePens();
        Assert.Equal((Standing.Thrall, Departure.BackToPens), (game.Now.Unit(ann).Standing, game.Now.LeavesBy(ann)));
        game.Must(new Stay(ann));
        Assert.Equal(free + 1, game.Now.FreePens());
        game.Must(new SendToPens(ann));
        game.Must(new EndWeek());
        Assert.Equal(free, game.Now.FreePens());
        Assert.Equal((Standing.Captive, Amount.Zero, Mark.Train), (game.Now.Unit(ann).Standing, game.Now.ObedienceOf(ann), game.Now.MarkOf(ann)));
        Assert.Null(game.Now.RecoveryOf(ann));
        Assert.Equal(4, game.Now.FreeBeds(Standing.Thrall));
        Assert.Empty(game.Now.MoodsNow(ann));
        // A week without food and clothes, and nobody works above level 1.
        game.Do(change => change.SetCarried(best, int.MaxValue, int.MaxValue));
        int weeks = game.Now.AftermathFor(ann, Standing.Thrall, best).Weeks;
        Assert.True(weeks < 22);
        game.Must(new Convert(ann, Standing.Thrall, best));
        game.Must(new EndWeek());
        Assert.Equal(new(weeks, weeks, Share.Percent(50), Share.Percent(50)), game.Now.RecoveryOf(ann));
    }

    [Fact]
    public void NobodyIsSentToPensThatAreFull()
    {
        TestGame game = New();
        Id<Unit> thrall = game.JoinsPlain(Standing.Thrall, "lore", 1);
        for (int captive = 0; captive < 4; captive++) game.Captive(1);
        Assert.Equal("captives/no-pen", game.Refused(new SendToPens(thrall)));
        Assert.Equal("captives/no-thrall", game.Refused(new SendToPens(game.Now.Captives()[0])));
    }

    [Fact]
    public void TheBestTeacherIsAtHomeAndGetsMostDone()
    {
        TestGame game = New(Yard);
        Id<Unit> ann = game.Captive(2), good = game.Torturer(6), better = game.Torturer(9), away = game.Torturer(15);
        game.Do(change => change.SetDuty(away, new(DutyKind.OnQuest)));
        Assert.Equal([better, good, away], game.Now.CouldConvert(ann, Standing.Thrall).Select(one => one.Teacher));
    }
}
