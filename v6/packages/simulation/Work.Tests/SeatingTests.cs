using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Work.Tests;

public sealed class SeatingTests
{
    private static readonly Role<Id<Unit>> A = new("A");

    [Fact]
    public void WhoMayDoAJob()
    {
        TestGame game = New(Kitchen, Torture, Colosseum);
        Id<Unit> thrall = game.Joins(Standing.Thrall, "intimidation"), captive = game.Joins(Standing.Captive, "cooking"), merc = game.JoinsWithout(Standing.Merc, "cooking"), other = game.JoinsWithout(Standing.Merc, "melee");
        Assert.Equal("work/mercs-only", game.Refused(new GiveJob(thrall, Torturer)));
        Assert.Equal("work/captives-dont-work", game.Refused(new GiveJob(captive, Cook)));
        Assert.Equal("work/lacks-skill", game.Refused(new GiveJob(merc, Cook)));
        Assert.Equal("fort/not-built", game.Refused(new GiveJob(merc, Farmer)));
        Assert.Equal("work/no-such-job", game.Refused(new GiveJob(merc, new(Kitchen, "farmer"))));
        game.Must(new GiveJob(merc, Laborer)); // everybody can do that
        game.Must(new GiveJob(other, Gladiator)); // and that also without the skill
        Assert.Equal("work/no-free-seat", game.Refused(new GiveJob(thrall, Laborer)));
        Assert.Equal("work/has-it-already", game.Refused(new GiveJob(merc, Laborer)));
    }

    [Fact]
    public void ANewJobTakesTheOldOnesPlace()
    {
        TestGame game = New(Farm);
        Id<Unit> ann = game.Joins(Standing.Merc);
        Assert.Equal([ann], game.Now.WithoutJob());
        Assert.True(Holds(new IsWithoutJob(A)));
        Assert.Equal([new JobGiven(ann, Laborer)], game.Must(new GiveJob(ann, Laborer)));
        Assert.Equal([new JobLeft(ann, Laborer), new JobGiven(ann, Farmer)], game.Must(new GiveJob(ann, Farmer)));
        Assert.Equal((1, 0), (game.Now.FreeSeats(Laborer), game.Now.FreeSeats(Farmer)));
        Assert.Equal((true, true, false), (Holds(new HasJob(A)), Holds(new WorksIn(A, Farm)), Holds(new WorksIn(A, WorkYard))));
        Assert.Empty(game.Now.WithoutJob());
        Assert.False(Holds(new IsWithoutJob(A)));
        Assert.Equal([new JobLeft(ann, Farmer)], game.Must(new TakeOffJob(ann)));
        Assert.Equal("work/no-job", game.Refused(new TakeOffJob(ann)));
        Assert.False(Holds(new HasJob(A)));

        bool Holds(Condition condition) => game.Now.Holds([condition], Cast.Nobody.With(A, ann));
    }

    [Fact]
    public void WhoForgetsTheSkillLeavesTheJobThatNeedsIt()
    {
        TestGame game = New(Kitchen, Colosseum);
        Id<Unit> cook = game.JoinsPlain(Standing.Merc, "melee", 5), fighter = game.JoinsPlain(Standing.Merc, "magic", 5);
        game.Learns(cook, "cooking", 5);
        game.Learns(fighter, "cooking", 5);
        game.Must(new GiveJob(cook, Cook));
        game.Must(new GiveJob(fighter, Gladiator));
        Assert.Equal([new JobLeft(cook, Cook)], game.Do(change => change.ForgetSkill(cook, new("cooking"))).OfType<JobLeft>());
        Assert.Empty(game.Do(change => change.ForgetSkill(fighter, new("cooking"))).OfType<JobLeft>()); // that one is done without it
    }

    [Fact]
    public void TwoChangePlaces()
    {
        TestGame game = New(Kitchen, Farm);
        Id<Unit> ann = game.Joins(Standing.Merc, "cooking"), bob = game.JoinsWithout(Standing.Merc, "cooking"), cid = game.Joins(Standing.Merc);
        game.Must(new GiveJob(ann, Farmer));
        game.Must(new GiveJob(bob, Laborer));
        Assert.Equal("work/not-their-seat", game.Refused(new GiveJob(cid, Farmer) { InPlaceOf = bob }));
        game.Must(new GiveJob(ann, Laborer) { InPlaceOf = bob });
        Assert.Equal((Laborer, Farmer), (game.Now.SeatOf(ann), game.Now.SeatOf(bob)));

        game.Must(new GiveJob(ann, Cook));
        game.Must(new GiveJob(ann, Farmer) { InPlaceOf = bob }); // Bob can't cook
        Assert.Equal((Farmer, null), (game.Now.SeatOf(ann), game.Now.SeatOf(bob)));

        game.Must(new GiveJob(cid, Farmer) { InPlaceOf = ann }); // Cid had none to give
        Assert.Equal((Farmer, null), (game.Now.SeatOf(cid), game.Now.SeatOf(ann)));
    }

    [Fact]
    public void TheJobStaysWhileTheyAreAway()
    {
        TestGame game = New(Kitchen);
        Id<Unit> ann = game.Joins(Standing.Merc, "cooking"), bob = game.Joins(Standing.Merc, "cooking");
        game.Must(new GiveJob(ann, Cook));
        Assert.Equal([ann], game.Now.Workers(Kitchen));
        game.Do(change => change.SetDuty(ann, new(DutyKind.OnQuest, Until: 1)));
        Assert.Empty(game.Now.Workers(Kitchen));
        Assert.Equal((Cook, "work/no-free-seat"), (game.Now.SeatOf(ann), game.Refused(new GiveJob(bob, Cook))));
        game.NextWeek();
        Assert.Equal([ann], game.Now.Workers(Kitchen));
    }

    [Fact]
    public void WhoeverIsAwayCanBeGivenAJob()
    {
        TestGame game = New(Farm);
        Id<Unit> ann = game.Joins(Standing.Merc);
        game.Do(change => change.SetDuty(ann, new(DutyKind.OnLoan, Until: 1)));
        Assert.Empty(game.Now.WithoutJob());
        game.Must(new GiveJob(ann, Farmer));
        Assert.Empty(game.Now.Workers(Farm));
        game.NextWeek();
        Assert.Equal([ann], game.Now.Workers(Farm));
    }

    [Fact]
    public void ATeacherWorksWhereTheyTeach()
    {
        TestGame game = New(Farm);
        Id<Unit> ann = game.Joins(Standing.Merc);
        Key<BuildingKind> hall = new("training-ground");
        game.Must(new GiveJob(ann, Farmer));
        game.Do(change => change.SetDuty(ann, new(DutyKind.InLesson, Until: 1) { Teaches = new(hall, new("melee")) }));
        Assert.Equal((0, 1), (game.Now.Workers(Farm).Count, game.Now.Workers(hall).Count));
    }

    [Fact]
    public void WhoeverLeavesOrChangesLosesTheJob()
    {
        TestGame game = New(Farm, Kitchen);
        Id<Unit> ann = game.Joins(Standing.Merc), thrall = game.Joins(Standing.Thrall);
        game.Must(new GiveJob(ann, Laborer));
        game.Must(new GiveJob(thrall, Farmer));
        Assert.Contains(new JobLeft(ann, Laborer), game.Do(change => change.Leave(ann, Departure.Dismissed)));
        Assert.Contains(new JobLeft(thrall, Farmer), game.Do(change => change.ChangeStanding(thrall, Standing.Captive)));
        Assert.Equal((1, 1), (game.Now.FreeSeats(Laborer), game.Now.FreeSeats(Farmer)));
    }

    [Fact]
    public void TheGameKnowsWhatNobodyCanDo()
    {
        TestGame game = New();
        Id<Unit> merc = game.JoinsWithout(Standing.Merc, "smithing");
        Assert.Equal(new Key<Skill>("smithing"), game.Now.MissingSkill(Smithy));
        foreach (string building in new[] { "market", "farm", "colosseum" }) Assert.Null(game.Now.MissingSkill(new(building)));
        game.Joins(Standing.Thrall, "smithing", "ranged");
        Assert.Null(game.Now.MissingSkill(Smithy));
        if (!game.Now.SkillsOf(merc).ContainsKey(new("ranged"))) Assert.Equal(new Key<Skill>("ranged"), game.Now.MissingSkill(Watchtower)); // mercs only
    }

    [Fact]
    public void AllJobsOneCanHaveAreOffered()
    {
        TestGame game = New(Farm, Torture);
        Id<Unit> thrall = game.JoinsWithout(Standing.Thrall, "cooking");
        Assert.Equal([new GiveJob(thrall, Farmer), new GiveJob(thrall, Laborer)], game.Now.Choices(thrall).Select(choice => choice.Command).OfType<GiveJob>().OrderBy(give => give.Seat.Building));
        game.Must(new GiveJob(thrall, Farmer));
        Assert.Contains(new TakeOffJob(thrall), game.Now.Choices(thrall).Select(choice => choice.Command));
    }
}
