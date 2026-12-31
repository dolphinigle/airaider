using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Work.Tests;

public sealed class AbsenceTests
{
    private static readonly Role<Id<Unit>> A = new("A");

    [Fact]
    public void ASquadThatIsntFullWorksOn()
    {
        TestGame game = New();
        Id<Unit> ann = game.Joins(Standing.Merc);
        Assert.Equal([new DutyBegan(ann, DutyKind.Planned)], game.Do(change => change.SetDuty(ann, new(DutyKind.Planned))));
        Assert.Equal((false, null, true), (game.Now.IsAway(ann), game.Now.WhyAway(ann), IsPicked()));
        Assert.Empty(game.Do(change => change.SetDuty(ann, new(DutyKind.Planned) { IsSquadFull = true })));
        Assert.Equal((true, DutyKind.Planned), (game.Now.IsAway(ann), game.Now.WhyAway(ann)));
        Assert.Equal([new DutyEnded(ann, DutyKind.Planned)], game.Do(change => change.EndDuty(ann)));
        Assert.Empty(game.Do(change => change.EndDuty(ann)));
        Assert.False(IsPicked());

        bool IsPicked() => game.Now.Holds([new IsAwayFor(A, DutyKind.Planned)], Cast.Nobody.With(A, ann));
    }

    [Fact]
    public void TheyAreBackAfterTheirLastWeek()
    {
        TestGame game = New();
        Id<Unit> ann = game.Joins(Standing.Merc), bob = game.Joins(Standing.Merc), cid = game.Joins(Standing.Thrall);
        game.Do(change =>
        {
            change.SetDuty(ann, new(DutyKind.OnQuest, Until: 1));
            change.SetDuty(bob, new(DutyKind.OnLoan, Until: 2));
            change.SetDuty(cid, new(DutyKind.Escaped));
        });
        game.NextWeek();
        Assert.Equal((false, true, true), Away());
        game.NextWeek();
        Assert.Equal((false, false, true), Away());

        (bool, bool, bool) Away() => (game.Now.IsAway(ann), game.Now.IsAway(bob), game.Now.IsAway(cid));
    }

    [Fact]
    public void NothingCanBeDoneWithSomebodyOnTheRun()
    {
        TestGame game = New(Farm);
        Id<Unit> thrall = game.Joins(Standing.Thrall), captive = game.Joins(Standing.Captive), ann = game.Joins(Standing.Merc);
        game.Must(new GiveJob(thrall, Farmer));
        game.Do(change =>
        {
            change.SetDuty(thrall, new(DutyKind.Escaped));
            change.SetDuty(captive, new(DutyKind.Escaped));
        });
        foreach (Command command in new Command[] { new GiveJob(thrall, Laborer), new TakeOffJob(thrall), new Dismiss(thrall), new LetGo(captive), new GiveJob(ann, Farmer) { InPlaceOf = thrall } })
            Assert.Equal("work/on-the-run", game.Refused(command));
        game.Do(change => change.EndDuty(thrall));
        game.Must(new Dismiss(thrall));
    }

    [Fact]
    public void WhoeverIsGoneIsNotAway()
    {
        TestGame game = New();
        Id<Unit> thrall = game.Joins(Standing.Thrall);
        game.Do(change => change.SetDuty(thrall, new(DutyKind.Escaped)));
        Assert.Contains(new DutyEnded(thrall, DutyKind.Escaped), game.Do(change => change.Leave(thrall, Departure.Escaped)));
        Assert.Null(game.Now.DutyOf(thrall));
    }

    [Fact]
    public void AllOfItIsSaved()
    {
        TestGame game = New(Farm);
        Id<Unit> ann = game.Joins(Standing.Merc);
        Duty lesson = new(DutyKind.InLesson, Until: 3) { Teaches = new(new("training-ground"), new("melee")) };
        game.Must(new GiveJob(ann, Farmer));
        game.Do(change => change.SetDuty(ann, lesson));
        game.SaveAndLoad();
        Assert.Equal((Farmer, lesson, 3), (game.Now.SeatOf(ann), game.Now.DutyOf(ann), game.Now.FreeBeds(Standing.Merc)));
    }
}
