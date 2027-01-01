using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

public sealed class JobsTests
{
    [Fact]
    public void AFreePlaceSaysWhatTheyWouldAdd()
    {
        TestGame game = New(Kitchen);
        Id<Unit> ann = game.Joins(Standing.Merc, "cooking");
        PlaceView place = game.Now.PlaceFor(ann, Kitchen);
        Assert.Equal((new GiveJob(ann, Cook), null, null), (place.Does, place.Out, place.WhyNot));
        Amount before = game.Now.TurnOf(Kitchen)?.Output ?? Amount.Zero;
        game.Must((GiveJob)place.Does!);
        Assert.Equal(place.Gain, game.Now.TurnOf(Kitchen)!.Output - before);
        Assert.Equal((null, null), (game.Now.PlaceFor(ann, Kitchen).Does, game.Now.PlaceFor(ann, Kitchen).WhyNot)); // they are there
    }

    [Fact]
    public void ARefusalNamesTheSkillTheyLack()
    {
        TestGame game = New(Kitchen);
        Id<Unit> bob = game.JoinsWithout(Standing.Merc, "cooking");
        PlaceView place = game.Now.PlaceFor(bob, Kitchen);
        Assert.Null(place.Does);
        Assert.NotNull(place.WhyNot);
        Assert.Equal("cooking", place.Skill?.Name);
        Assert.Equal(game.Now.PlaceFor(bob, new("gate")).WhyNot, game.Now.PlaceFor(bob, Dormitory).WhyNot);
    }

    [Fact]
    public void WhereAllIsTakenSomebodyMakesRoom()
    {
        TestGame game = New(Kitchen);
        Id<Unit> ann = game.Joins(Standing.Merc, "cooking"), bob = game.Joins(Standing.Merc, "cooking");
        game.Must(new GiveJob(bob, Cook));
        PlaceView place = game.Now.PlaceFor(ann, Kitchen);
        Assert.Equal((bob, null), (place.Out, place.OutGoes));
        game.Must(new GiveJob(ann, Laborer));
        Assert.Equal((bob, WorkYard), (game.Now.PlaceFor(ann, Kitchen).Out, game.Now.PlaceFor(ann, Kitchen, bob).OutGoes)); // everybody can labour
        game.Do(change => change.SetDuty(bob, new(DutyKind.OnQuest)));
        Assert.Null(game.Now.PlaceFor(ann, Kitchen).Does);
        Assert.NotNull(game.Now.PlaceFor(ann, Kitchen).WhyNot);
    }

    [Fact]
    public void WhoIsAwayOrLaidUpCantBeHeld()
    {
        TestGame game = New();
        Id<Unit> ann = game.Joins(Standing.Merc), bob = game.Joins(Standing.Merc);
        Assert.Null(game.Now.WhyNotHeld(ann));
        game.Do(change => change.SetDuty(ann, new(DutyKind.OnQuest)));
        Assert.NotNull(game.Now.WhyNotHeld(ann));
        game.Hurt(bob, 3);
        Assert.NotNull(game.Now.WhyNotHeld(bob));
    }

    [Fact]
    public void APlateHasItsWorkersAndItsFreePlaces()
    {
        TestGame game = New(Kitchen);
        Id<Unit> ann = game.Joins(Standing.Merc, "cooking");
        Assert.Null(Plate(Kitchen).Seats[0].Who);
        game.Must(new GiveJob(ann, Cook));
        Assert.Equal((ann, false), (Plate(Kitchen).Seats[0].Who!.Unit, Plate(Kitchen).Seats[0].IsAway));
        Assert.Equal(PlateKind.Goods, Plate(WorkYard).Number!.Kind);
        Assert.Empty(Plate(Dormitory).Seats); // its place is bought later

        BuildingPlateView Plate(Key<BuildingKind> building) => game.Now.JobPlates(coming: null).First(plate => plate.Building == building);
    }
}
