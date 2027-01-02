using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Xunit;
using static Misfits.Fort.Tests.FortGame;

namespace Misfits.Fort.Tests;

public sealed class GroundTests
{
    [Fact]
    public void WhoFindsNoRoomBesideTheGateIsUpstairs()
    {
        TestGame game = Started();
        Assert.Equal([At(1, 1), At(0, 0), At(1, 0), At(2, 0), At(3, 0)], game.Now.OpenPlaces());
        Assert.Equal([WarRoom, Dormitory, WorkYard, Gate, null], game.Now.OpenPlaces().Select(where => game.Now.BuildingAt(where)));
        Assert.All(game.Now.Buildings(), building => Assert.Equal(1, building.Tier));
    }

    [Fact]
    public void AFortBeginsWithThreePlaces()
    {
        TestGame game = Bare();
        game.Do(change => change.Found([.. change.Now.Defs<BuildingKind>().Where(kind => kind.FromStart).Select(kind => kind.Key)]));
        Assert.Equal([At(1, 0), At(2, 0), At(3, 0)], game.Now.OpenPlaces());
        Assert.Equal([Dormitory, Gate, null], game.Now.OpenPlaces().Select(where => game.Now.BuildingAt(where)));
    }

    [Fact]
    public void WhatIsOnTheEdgeCanBeOpened() => Assert.Equal(
        [At(1, 2), At(0, 1), At(2, 1), At(3, 1), At(4, 0), At(0, -1), At(1, -1), At(2, -1), At(3, -1)], Started().Now.Openable());

    [Fact]
    public void OnTheGroundOnlyWhatIsBesideAnOpenPlaceIsOpenedAndItCostsTenGold()
    {
        TestGame game = Bare();
        game.Do(change =>
        {
            change.Found([Dormitory, Gate]);
            change.HasHadItsFirstWeek();
        });
        game.PaysExactly(new OpenPlace(At(4, 0)), ("gold", 10));
        game.Must(new MoveBuilding(At(1, 0), At(4, 0)));
        Assert.Equal("fort/ground-stays", game.Refused(new ClosePlace(At(1, 0))));

        TestGame bare = Bare();
        bare.Do(change => change.HasHadItsFirstWeek());
        Assert.Equal("fort/nothing-beside", bare.Refused(new OpenPlace(At(0, 0))));
    }

    [Theory]
    [InlineData(1, 1)]
    [InlineData(-1, 1)]
    [InlineData(3, 3)]
    [InlineData(-4, 4)]
    [InlineData(10, 10)]
    [InlineData(-10, 10)]
    public void APlaceCostsTenGoldForEveryFloorAway(int floor, int tens)
    {
        TestGame game = Rich();
        for (int step = Math.Sign(floor); step != floor; step += Math.Sign(floor)) game.Must(new OpenPlace(At(4, step)));
        Assert.Equal([new PlaceOpened(At(4, floor))], game.PaysExactly(new OpenPlace(At(4, floor)), ("gold", 10 * tens)));
        Assert.Null(game.Now.BuildingAt(At(4, floor)));
    }

    [Theory]
    [InlineData(3, 0, "fort/open-already")]
    [InlineData(3, 2, "fort/nothing-below")]
    [InlineData(3, -2, "fort/no-way-down")]
    [InlineData(5, 0, "fort/outside")]
    [InlineData(-1, 0, "fort/outside")]
    [InlineData(0, 11, "fort/outside")]
    [InlineData(0, -11, "fort/outside")]
    public void NoPlaceHangsInTheAir(int column, int floor, string why) => Assert.Equal(why, Rich().Refused(new OpenPlace(At(column, floor))));

    [Fact]
    public void NobodyBuildsOrDigsOutToTheSide()
    {
        TestGame game = Rich();
        foreach (Spot where in new[] { At(3, -1), At(3, -2), At(1, 2) }) game.Must(new OpenPlace(where));
        Assert.Equal("fort/no-way-down", game.Refused(new OpenPlace(At(2, -2))));
        Assert.Equal("fort/nothing-below", game.Refused(new OpenPlace(At(2, 2))));
    }

    [Fact]
    public void AnEmptyPlaceUpstairsGoesWhenNothingStandsOnIt()
    {
        TestGame game = Rich();
        game.Must(new OpenPlace(At(3, 1)));
        game.Must(new OpenPlace(At(3, 2)));
        Amount gold = game.Held("gold");
        Assert.Equal("fort/holds-one-above", game.Refused(new ClosePlace(At(3, 1))));
        Assert.Equal([new PlaceClosed(At(3, 2))], game.Must(new ClosePlace(At(3, 2))));
        game.Must(new ClosePlace(At(3, 1)));
        Assert.Equal((false, gold), (game.Now.IsOpen(At(3, 1)), game.Held("gold")));
    }

    [Fact]
    public void ADugPlaceGoesWhenNothingIsDugBelowIt()
    {
        TestGame game = Rich();
        foreach (Spot where in new[] { At(3, -1), At(3, -2), At(2, -1) }) game.Must(new OpenPlace(where));
        Assert.Equal("fort/only-way-down", game.Refused(new ClosePlace(At(3, -1))));
        foreach (Spot where in new[] { At(3, -2), At(3, -1), At(2, -1) }) game.Must(new ClosePlace(where));
        Assert.Equal(6, game.Now.OpenPlaces().Count);
    }

    [Theory]
    [InlineData(3, 0, "fort/ground-stays")]
    [InlineData(1, 1, "fort/something-stands-there")]
    [InlineData(2, 1, "fort/not-open")]
    public void WhatIsInUseStays(int column, int floor, string why) => Assert.Equal(why, Started().Refused(new ClosePlace(At(column, floor))));

    [Fact]
    public void AStairLeadsToEveryFloor()
    {
        TestGame game = Rich();
        Assert.Equal((Much(1.78), null, null), (game.Now.StairFrom(0), game.Now.StairFrom(1), game.Now.StairFrom(-1)));
        game.Must(new OpenPlace(At(3, -1)));
        Assert.Equal(Much(3.78), game.Now.StairFrom(-1)); // where it was dug first
        game.Must(new OpenPlace(At(4, -1)));
        Assert.Equal(Much(4), game.Now.StairFrom(-1)); // before the first wall there is
        game.Must(new MoveStair(-1, Much(4.86)));
        Assert.Equal(Much(4.86), game.Now.StairFrom(-1));
        foreach (double along in new[] { 3.13, 4.87, 1.5, -3 }) Assert.Equal("fort/stair-leaves-its-floors", game.Refused(new MoveStair(-1, Much(along))));
        Assert.Equal("fort/no-stair", game.Refused(new MoveStair(1, Much(1.5))));
    }

    [Fact]
    public void AStairKeepsClearOfTheStairBelowOfDecorationsAndOfWhereThePlayerPutIt()
    {
        TestGame game = Rich();
        foreach (int column in new[] { 2, 3 }) game.Must(new OpenPlace(At(column, 1)));
        Assert.Equal(Much(2), game.Now.StairFrom(0));
        foreach (int column in new[] { 1, 3, 2 }) game.Must(new OpenPlace(At(column, 2)));
        Assert.Equal(Much(3), game.Now.StairFrom(1));
        game.Must(new MoveStair(0, Much(1.5)));
        game.Must(new OpenPlace(At(4, 1)));
        Assert.Equal(Much(1.5), game.Now.StairFrom(0));
    }

    [Fact]
    public void AStairMovesAsideWhenItsFloorGoes()
    {
        TestGame game = Rich();
        foreach (int column in new[] { 2, 3, 4 }) game.Must(new OpenPlace(At(column, -1)));
        game.Must(new MoveStair(-1, Much(4))); // in front of a wall
        game.Must(new ClosePlace(At(4, -1)));
        Assert.Equal(Much(3.78), game.Now.StairFrom(-1));
        game.Must(new ClosePlace(At(3, -1)));
        game.Must(new ClosePlace(At(2, -1)));
        Assert.Null(game.Now.StairFrom(-1));
        game.Must(new OpenPlace(At(0, -1)));
        Assert.Equal(Much(0.78), game.Now.StairFrom(-1));
    }
}
