using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

/// <summary>What the Build layer and the building tree say.</summary>
public sealed class BuildTests
{
    [Fact]
    public void EveryBuildingIsOnTheShelfOnce()
    {
        TestGame game = New();
        Assert.Equal(game.Now.Defs<BuildingKind>().Select(kind => kind.Key).Order(), game.Now.BuildView().Families.SelectMany(family => family.Signs).Select(sign => sign.Building).Order());
    }

    [Fact]
    public void WhatMustStandFirstIsNamedAndOpensIt()
    {
        TestGame game = New();
        SignView kitchen = game.Now.BuildView().Sign(Smithy);
        Assert.Equal(SignState.Locked, kitchen.State);
        Key<BuildingKind> first = kitchen.First[0];
        game.Do(change => change.Build(first));
        Assert.NotEqual(SignState.Locked, game.Now.BuildView().Sign(Smithy).State);
    }

    [Fact]
    public void ItCanBeBuiltWhereThePlaceIsGreenAndNowhereElse()
    {
        TestGame game = Rich();
        Seq<PriceView> price = game.Now.BuildView().Sign(Kitchen).Price;
        Assert.NotEmpty(price);
        BuildingToBuildView kitchen = game.Now.ToBuild(Kitchen);
        Assert.Contains(kitchen.Places, place => place.Does is not null);
        foreach (ChoiceOfPlace place in kitchen.Places) Assert.Equal(place.Does is null, game.Now.Refuse(new Build(Kitchen, place.Where)) is not null);
        Amount gold = game.Now.Held(Holdings.Gold);
        game.Must(kitchen.Places.First(place => place.Does is not null).Does!);
        Assert.Equal(price.First(one => one.What == Holdings.Gold).HowMuch, gold - game.Now.Held(Holdings.Gold));
        Assert.Equal((SignState.Built, 1), (game.Now.BuildView().Sign(Kitchen).State, game.Now.BuildView().Sign(Kitchen).Tier));
    }

    /// <summary>What belongs on the ground doesn't ask for a place under it.</summary>
    [Fact]
    public void WhereNoPlaceIsFreeItSaysWhichToOpen()
    {
        TestGame game = Rich();
        Assert.Empty(game.Now.ToBuild(Kitchen).NewPlaces);
        foreach (Spot free in game.Now.PlacesFor(Kitchen)) game.Do(change => change.Place(Dormitory, game.Now.Standing(Dormitory)!.Tier, free));
        Seq<Spot> opens = game.Now.ToBuild(Kitchen).NewPlaces;
        Assert.NotEmpty(opens);
        game.Must(new OpenPlace(opens[0]));
        Assert.Contains(game.Now.ToBuild(Kitchen).Places, place => place.Does is not null && place.Where == opens[0]);
        Assert.Empty(game.Now.ToBuild(Kitchen).NewPlaces);
        Assert.All(game.Now.ToBuild(new("mine")).NewPlaces, where => Assert.True(where.Floor < Spot.Ground));
    }

    [Fact]
    public void WhoIsPoorSeesWhatIsMissing()
    {
        TestGame game = New(Farm);
        game.Hold(("gold", 0));
        SignView sign = game.Now.BuildView().Sign(Kitchen);
        Assert.Equal(SignState.Short, sign.State);
        Assert.Contains(sign.Price, price => price.What == Holdings.Gold && price.IsShort);
        Assert.Empty(game.Now.ToBuild(Kitchen).Places);
    }

    [Fact]
    public void WhatIsMissingIsBoughtWithIt()
    {
        TestGame game = With(new("market"), 1);
        game.Hold(("gold", 1_000), ("wood", 0));
        SignView sign = game.Now.BuildView().Sign(Farm);
        BuildingToBuildView farm = game.Now.ToBuild(Farm);
        Assert.Equal(SignState.Short, sign.State);
        Amount costs = sign.Price.First(price => price.What == Holdings.Gold).HowMuch + farm.Buys!.Value;
        game.Must(farm.Places.First(place => place.Does is not null).Does!);
        Assert.NotNull(game.Now.Standing(Farm));
        Assert.Equal(Amount.Of(1_000) - costs, game.Now.Held(Holdings.Gold));
    }

    [Fact]
    public void ASkillNobodyHasIsNamedBeforeItIsBuilt()
    {
        TestGame game = Rich();
        Assert.Equal("cooking", game.Now.ToBuild(Kitchen).Missing?.Key.Name);
        game.Joins(Standing.Merc, "cooking");
        Assert.Null(game.Now.ToBuild(Kitchen).Missing);
    }

    [Fact]
    public void TheBestOfTheCompanyAreNamed()
    {
        TestGame game = Rich();
        Assert.Null(Cooks().Highest);
        Id<Unit> ann = game.Joins(Standing.Merc, "cooking"), bob = game.Joins(Standing.Merc, "cooking");
        game.HasOnly(ann, ("cooking", 5, 1));
        game.HasOnly(bob, ("cooking", 3, 6));
        Assert.Equal((bob, ann), (Cooks().Highest!.Who.Unit, Cooks().MostStars!.Who.Unit));
        game.HasOnly(ann, ("cooking", 5, 7));
        Assert.Equal(ann, Cooks().Highest!.Who.Unit);
        Assert.Null(Cooks().MostStars);

        BestWithView Cooks() => Assert.Single(game.Now.ToBuild(Kitchen).Best);
    }

    [Fact]
    public void ALiftedRoomChangesPlacesAndOnlySomeCanGo()
    {
        TestGame game = Rich();
        Spot from = game.Now.RoomsOf(Dormitory)[0];
        LiftedRoomView lifted = game.Now.Lifted(from);
        Assert.Null(lifted.Demolish); // the last one stays
        ChoiceOfPlace onto = lifted.Places.First(place => place.Does is not null && game.Now.BuildingAt(place.Where) is not null);
        Key<BuildingKind> other = game.Now.BuildingAt(onto.Where)!.Value;
        game.Must(onto.Does!);
        Assert.Equal((Dormitory, other), (game.Now.BuildingAt(onto.Where), game.Now.BuildingAt(from)));
    }

    [Fact]
    public void APlaceIsOpenedForItsPriceAndSaysWhatCantStandThere()
    {
        TestGame game = Rich();
        OpeningView dug = game.Now.BuildView().Openings.First(opening => opening.IsDug);
        Assert.Null(dug.WhyNot);
        game.Must(new OpenPlace(dug.Where));
        Assert.DoesNotContain(game.Now.BuildView().Openings, opening => opening.Where == dug.Where);
        EmptyPlaceView place = game.Now.EmptyPlace(dug.Where);
        Assert.Empty(place.WhyNot);
        Assert.Equal(new ClosePlace(dug.Where), place.Close);
        Spot high = game.Now.BuildView().Openings.First(opening => !opening.IsDug).Where;
        game.Must(new OpenPlace(high));
        Assert.Contains(game.Now.EmptyPlace(high).WhyNot, no => no.Building == new Key<BuildingKind>("mine"));
    }

    [Fact]
    public void GoodsStandAtTheTierThatBringsThemAndOnlyOnce()
    {
        Seq<TierGoods> goods = New().Now.ToBuild(Smithy).Goods;
        Assert.Equal(goods.Select(tier => tier.Tier).Order(), goods.Select(tier => tier.Tier));
        Assert.Contains(goods[0].Goods, good => good.Key == new Key<Good>("iron"));
        Assert.Distinct(goods.SelectMany(tier => tier.Goods));
    }

    private static TestGame Rich()
    {
        TestGame game = New(Farm);
        game.Hold(("gold", 10_000), ("wood", 1_000), ("planks", 1_000), ("prestige", 1_000));
        return game;
    }

    [Fact]
    public void ANewBuildingSaysWhatItMakesAndWhoCouldWorkThere()
    {
        TestGame game = New();
        game.Do(change => change.Build(Farm));
        BuiltView built = game.Now.Built(Farm);
        Assert.NotEmpty(built.Makes);
        Assert.NotNull(built.Skill);
        Assert.Equal(game.Now.WhoCouldWork(Farm).Take(3), built.Who.Select(one => one.Unit));
    }
}
