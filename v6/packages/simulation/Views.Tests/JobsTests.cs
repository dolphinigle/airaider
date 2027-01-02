using Misfits.Core;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Prestige;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Week;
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

    /// <summary>Whoever is picked goes, also from a quest, and nobody in their stead (point 4769).</summary>
    [Fact]
    public void WhoeverIsPickedMakesRoomAndNobodyElse()
    {
        TestGame game = With(Kitchen, 1, new Key<UpgradeKind>("kitchen/seat-cook"));
        Id<Unit> ann = game.Joins(Standing.Merc, "cooking"), bob = game.Joins(Standing.Merc, "cooking"), cid = game.Joins(Standing.Merc, "cooking");
        game.Must(new GiveJob(ann, Cook));
        Assert.Equal(ann, Instead().InPlaceOf); // though a place is free
        Assert.Null(((GiveJob)game.Now.PlaceFor(cid, Kitchen, ann).Does!).InPlaceOf);
        game.Must(new GiveJob(bob, Cook));
        game.Do(change => change.SetDuty(ann, new(DutyKind.OnQuest)));
        Assert.Equal(ann, game.Now.PlaceFor(cid, Kitchen, ann).Out);
        game.Must(Instead());
        Assert.Equal((null, Cook, Cook), (game.Now.SeatOf(ann), game.Now.SeatOf(bob), game.Now.SeatOf(cid)));

        GiveJob Instead() => (GiveJob)game.Now.Candidates(Kitchen, Cook.Job, inPlaceOf: ann).First(one => one.Who.Unit == cid).Does;
    }

    /// <summary>The list of who could work there is made without trying anybody out; it may offer nobody whom the building then refuses, and leave nobody out.</summary>
    [Fact]
    public void WhoCouldWorkThereIsWhomTheBuildingTakes()
    {
        TestGame game = New(Kitchen);
        Id<Unit> ann = game.Joins(Standing.Merc, "cooking"), bob = game.Joins(Standing.Merc, "cooking"), cid = game.Joins(Standing.Merc, "cooking"), dan = game.JoinsWithout(Standing.Merc, "cooking");
        game.Must(new GiveJob(ann, Cook));
        game.Must(new GiveJob(cid, Laborer));
        game.Hurt(bob, 3);
        foreach (Key<BuildingKind> building in game.Now.Buildings().Select(one => one.Kind))
            Assert.Equal(new[] { ann, bob, cid, dan }.Where(unit => game.Now.WhyNotHeld(unit) is null && game.Now.PlaceFor(unit, building).Does is not null), game.Now.WhoCouldWork(building).Order());
        Assert.Equal(cid, Assert.Single(game.Now.WhoCouldWork(Kitchen)));
        CandidateView instead = Assert.Single(game.Now.Candidates(Kitchen, Cook.Job, inPlaceOf: ann));
        Assert.Equal(game.Now.PlaceFor(cid, Kitchen, ann, Cook.Job).Does, instead.Does);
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

    /// <summary>Beside the sign of Prestige, Control or Morale stands what the fort gets of it, and not the work behind it.</summary>
    [Fact]
    public void APlateShowsWhatItsSignSays()
    {
        Key<BuildingKind> library = new("library"), gate = new("gate"), mess = new("mess-hall");
        TestGame game = New(library, Torture, mess);
        Id<Unit> lore = game.Joins(Standing.Merc, "lore"), torturer = game.Joins(Standing.Merc, "intimidation");
        game.Joins(Standing.Thrall, "melee");
        game.Must(new GiveJob(lore, new(library, "librarian")));
        game.Must(new GiveJob(torturer, Torturer));
        (PlateKind, Amount) ofLibrary = Plate(library);
        Amount? inData = game.Now.RoomData(coming: null).First(room => room.Building == gate).Numbers.First(number => number.Of == DataOf.Prestige).Number;
        Assert.Equal((PlateKind.Control, game.Now.Control()), Plate(Torture));
        Assert.Equal((PlateKind.Spirits, game.Now.StaffPoints(new Key<Need>("food"))), Plate(mess));
        Seq<PrestigeFrom> counted = Assert.Single(game.Must(new EndWeek()).OfType<PrestigeCounted>()).From;
        Assert.Equal(((PlateKind.Prestige, Of(library)), Of(gate)), (ofLibrary, inData));

        (PlateKind, Amount) Plate(Key<BuildingKind> building) => game.Now.JobPlates(coming: null).First(plate => plate.Building == building).Number is { } number ? (number.Kind, number.HowMuch) : default;
        Amount Of(Key<BuildingKind> building) => counted.First(one => one.Building == building).Amount;
    }
}
