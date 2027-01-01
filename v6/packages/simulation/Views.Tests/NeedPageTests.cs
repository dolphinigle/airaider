using Misfits.Captives;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

/// <summary>The sheets of buildings that meet a need, house people, treat them or keep things.</summary>
public sealed class NeedPageTests
{
    private static readonly Key<BuildingKind> Tavern = new("tavern"), Infirmary = new("infirmary"), Warehouse = new("warehouse");

    [Fact]
    public void EachGoodIsServedForSaleOrLocked()
    {
        TestGame game = New(Tavern);
        game.Hold(("gold", 1_000_000), ("prestige", 10_000), ("water", 50), ("milk", 0));
        game.Joins(Standing.Merc, "melee");
        NeedPageView page = Page(game);
        Assert.Equal(PlateState.On, Of(page, "water").State);
        Assert.Equal(page.People, Of(page, "water").Getting);
        Assert.Equal(PlateState.Locked, Of(page, "grog").State);

        NeedPlateView milk = Of(page, "milk");
        Assert.Contains(milk.State, new[] { PlateState.ForSale });
        foreach (PriceView price in milk.Price) game.Hold((price.What.Name, 1_000_000));
        game.Must(Of(Page(game), "milk").Does!);
        game.Hold(("milk", 0));
        Assert.Equal(PlateState.Out, Of(Page(game), "milk").State);
        game.Hold(("milk", 50));
        Assert.Equal(PlateState.On, Of(Page(game), "milk").State);
        game.Must(Of(Page(game), "milk").Does!);
        Assert.Equal((PlateState.Off, 0), (Of(Page(game), "milk").State, Of(Page(game), "milk").Getting));
    }

    [Fact]
    public void TheSwitchUndoesWhateverMadeItOff()
    {
        TestGame game = New(Tavern);
        game.Joins(Standing.Merc, "melee");
        // Water comes with the building: nothing switches it but who gets it.
        game.Must(Of(Page(game), "water").Does!);
        Assert.Equal(PlateState.Off, Of(Page(game), "water").State);
        game.Must(Of(Page(game), "water").Does!);
        Assert.NotEqual(PlateState.Off, Of(Page(game), "water").State);
    }

    [Fact]
    public void WhoeverIsTickedGetsItAndTheLastOfABasicNeedStays()
    {
        TestGame game = New(Tavern);
        Id<Unit> ann = game.Joins(Standing.Merc, "melee");
        ServedView one = Serving(game, "water").Who.Single(who => who.Who.Unit == ann);
        Assert.True(one is { Gets: true, IsKept: true });
        Assert.NotNull(game.Now.Refuse(one.Does));
        RuleView rule = Serving(game, "water").Rule!;
        Assert.True(rule is { IsForAll: true, NewcomersToo: null });
    }

    [Fact]
    public void ABedSaysWhatHealsInIt()
    {
        TestGame game = New(Infirmary);
        Id<Unit> ann = game.Joins(Standing.Merc, "melee");
        game.Hurt(ann, 2);
        string bed = game.Now.Def(Infirmary).Jobs.Single(job => !job.IsWork).Name;
        CandidateView lies = Assert.Single(game.Now.Candidates(Infirmary, bed, inPlaceOf: null));
        game.Must(lies.Does);
        SeatView seat = Inside(game, Infirmary).Seats.Single(one => one.Who?.Unit == ann);
        Assert.Equal(1, seat.Treatment!.Others);
        Assert.Equal(game.Now.FeeOf(game.Now.WorstWoundOf(ann)!.Star), seat.Treatment.Fee);
    }

    [Fact]
    public void EveryoneHasABedOrIsSaidToHaveNone()
    {
        TestGame game = New();
        game.Joins(Standing.Merc, "melee");
        BedsView beds = Inside(game, Dormitory).Beds!;
        Assert.Equal(game.Now.Mercs().Count, beds.Who.Count + beds.Without.Count);
        Assert.Equal(game.Now.Beds(Standing.Merc), beds.Beds);
    }

    [Fact]
    public void WhoHasEnoughMoraleForOneLevelMoreIsMarked()
    {
        TestGame game = New();
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 4);
        LodgerView Ann() => Inside(game, Dormitory).Beds!.Who.Single(one => one.Who.Unit == ann);
        Assert.Equal(game.Now.NeededFor(Standing.Merc, 5), Ann().Needs);
        Assert.Equal(Ann().Who.Spirits >= Ann().Needs, Ann().CouldRise);
    }

    [Fact]
    public void ThePrisonHasCellsForThrallsAndPensForCaptives()
    {
        TestGame game = New(Prison);
        Id<Unit> dag = game.JoinsPlain(Standing.Thrall, "melee", 3), captive = game.Joins(Standing.Captive);
        InsideView prison = Inside(game, Prison);
        Assert.Equal((Standing.Thrall, dag), (prison.Beds!.Whose, Assert.Single(prison.Beds.Who).Who.Unit));
        Assert.Equal((captive, game.Now.AllPens()), (Assert.Single(prison.Pens!.Captives).Who.Unit, prison.Pens.Pens));
        Assert.Null(Inside(game, Dormitory).Pens);
    }

    [Fact]
    public void ControlIsTheSumOfItsPartsAndEachThrallHasAShareOfTheDefiance()
    {
        Key<BuildingKind> tower = new("watchtower");
        TestGame game = New(Prison, Torture, tower);
        Id<Unit> tor = game.JoinsPlain(Standing.Merc, "intimidation", 6), eye = game.JoinsPlain(Standing.Merc, "ranged", 4), dag = game.JoinsPlain(Standing.Thrall, "melee", 3), eve = game.JoinsPlain(Standing.Thrall, "melee", 5);
        game.Must(new GiveJob(tor, Torturer));
        game.Must(new GiveJob(eye, new(tower, "overseer")));
        ControlView control = Inside(game, Torture).Control!;
        Assert.Equal((game.Now.Control(), game.Now.Defiance()), (control.Control, control.Defiance));
        Assert.Equal(control.Control, control.Parts.Aggregate(Amount.Zero, (sum, part) => sum + part.Gives));
        Assert.NotNull(control.Parts[0].Work);
        Assert.Equal(tower, control.Parts[^1].Building);
        Assert.Equal([dag, eve], control.Thralls.Select(one => one.Who.Unit).Order());
        Assert.Equal(control.Defiance, control.Thralls.Aggregate(Amount.Zero, (sum, one) => sum + one.Defiance));
        Assert.Null(Inside(game, tower).Control!.Parts[0].Building);
        Assert.Null(Inside(game, Prison).Control);
    }

    [Fact]
    public void TheWarehouseSaysWhatIsLost()
    {
        TestGame game = New(Warehouse);
        game.Hold(("gold", 10_000), ("vegetables", 1_000));
        StoresView stores = Inside(game, Warehouse).Stores!;
        Assert.Equal(game.Now.WillSpoil(Holdings.Gold), stores.Gold.Gone);
        Assert.Contains(stores.Spoils, one => one.Good!.Key.Name == "vegetables" && one.Gone == game.Now.WillSpoil(new("vegetables")));
        Assert.Null(stores.Bench);
    }

    private static NeedPageView Page(TestGame game) => Inside(game, Tavern).Need!;
    private static NeedPlateView Of(NeedPageView page, string good) => page.Plates.First(plate => plate.Good?.Key.Name == good);
    private static ServingView Serving(TestGame game, string good) => game.Now.Serving(Page(game), Of(Page(game), good));
    private static InsideView Inside(TestGame game, Key<BuildingKind> building) => game.Now.InsideView(building, game.Now.FortPageView(coming: null), coming: null);
}
