using Misfits.Core;
using Misfits.Stock;
using Misfits.Testing;
using Xunit;
using static Misfits.Fort.Tests.FortGame;

namespace Misfits.Fort.Tests;

public sealed class StandingTests
{
    [Fact]
    public void WhatIsPossibleIsAskedNotTheBuilding()
    {
        TestGame game = Rich();
        Assert.Equal([(Dormitory, 4)], game.Now.Able<Houses>().Select(able => (able.Building.Kind, able.Ability.Each)));
        game.Must(new Build(Prison, At(3, 0)));
        Assert.Equal([Dormitory, Prison], game.Now.Able<Houses>().Select(able => able.Building.Kind));
        Assert.Equal(4, game.Now.Beds(Units.Standing.Thrall));
    }

    [Theory]
    [InlineData(1, 0)]
    [InlineData(2, 10)]
    [InlineData(4, 30)]
    public void EachTierAboveTheFirstGivesATenth(int tier, int percent)
    {
        TestGame game = Started();
        game.Do(change => change.Place(Warehouse, tier, At(3, 0)));
        Sum<Share> keeping = game.Now.Raise(StockModule.Keeping, Share.All);
        Assert.Equal(Share.Percent(100 + percent), keeping.Total);
        Assert.Equal(percent == 0 ? 0 : 1, keeping.Why.Count);
    }

    [Fact]
    public void ANameFollowsTheTier()
    {
        TestGame game = Rich();
        Assert.Equal(Line.Of("fort/buildings/farm/tier-1"), game.Now.BuildingName(Farm));
        game.Must(new Build(Farm, At(3, 0)));
        game.Must(new RaiseTier(Farm));
        Assert.Equal(new Phrase(Line.Of("fort/buildings/farm/tier-2")), game.Now.Named("building", "farm"));
    }

    [Fact]
    public void ContentCanAskWhatStands()
    {
        TestGame game = Rich();
        game.Must(new AddRoom(Dormitory, At(3, 0)));
        Assert.True(Holds(new(Dormitory)));
        Assert.True(Holds(new(Dormitory) { Rooms = 2 }));
        Assert.False(Holds(new(Dormitory) { Rooms = 3 }));
        Assert.False(Holds(new(Dormitory) { Tier = 2 }));
        Assert.False(Holds(new(Farm)));

        bool Holds(BuildingStands asked) => game.Now.Holds([asked], Cast.Nobody);
    }

    [Fact]
    public void AllOfItIsSaved()
    {
        TestGame game = Rich();
        game.Must(new Build(Farm, At(3, 0)));
        game.Must(new RaiseTier(Farm));
        game.Must(new OpenPlace(At(0, 1)));
        game.Must(new MoveStair(0, Much(1.25)));
        game.Must(new BuyUpgrade(new("farm/manure-cart")));
        game.Must(new BuyTiles([new(Farm, 3)]));
        game.Do(change => change.Win(new("standing-torch")));
        game.Must(new PutUp(new("standing-torch"), new(At(3, 0), IsWall: true)));
        Reading before = game.Now;
        game.SaveAndLoad();
        Assert.NotSame(before, game.Now);
        Assert.Equal((before.OpenPlaces(), before.Buildings(), Much(1.25)), (game.Now.OpenPlaces(), game.Now.Buildings(), game.Now.StairFrom(0)));
        Assert.Equal((before.UpgradesOf(Farm), 5, Much(13)), (game.Now.UpgradesOf(Farm), game.Now.Tiles(Farm), game.Now.PrestigeHeldBy(Farm)));
        Assert.Equal(before.SpotsOf(new("standing-torch")), game.Now.SpotsOf(new("standing-torch")));
    }

    [Fact]
    public void TheButtonSaysWhatItCosts()
    {
        Choice raise = Started().Now.Choices(Dormitory)[0];
        Assert.Equal((new RaiseTier(Dormitory), Much(21), "stock/short-of"), ((RaiseTier)raise.Command, raise.Cost.Pays[0].HowMuch, raise.Refused!.Why.Key));
        Assert.Equal(Cost.Nothing, Started().Now.Choices(Farm)[0].Cost); // not built: there is no next tier
    }
}
