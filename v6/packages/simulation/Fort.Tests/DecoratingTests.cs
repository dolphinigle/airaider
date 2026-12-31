using Misfits.Core;
using Misfits.Testing;
using Xunit;
using static Misfits.Fort.Tests.FortGame;

namespace Misfits.Fort.Tests;

public sealed class DecoratingTests
{
    /// <summary>Many of it can stand, in rooms and at walls; there is one of the others, and the tiger is too wide for a wall.</summary>
    private static readonly Key<Decoration> Torch = new("standing-torch"), Urn = new("ancient-urn"), Tiger = new("amber-tiger");

    [Fact]
    public void WhatIsWonLiesInTheChest()
    {
        TestGame game = Started();
        Assert.Equal([new DecorationWon(Urn)], game.Do(change => change.Do([new Win(Urn)], Cast.Nobody, Line.Of("test/why"))));
        Assert.Empty(game.Do(change => change.Win(Urn))); // won before, in an earlier game
        Assert.Equal([Urn], game.Now.Chest());
        Assert.Equal("fort/not-won", game.Refused(new PutUp(Torch, Room(0, 0))));
    }

    [Fact]
    public void OneOfAKindLeavesItsOldPlace()
    {
        TestGame game = All();
        game.Must(new PutUp(Urn, Room(0, 0)));
        game.Must(new Flip(Room(0, 0)));
        Assert.DoesNotContain(Urn, game.Now.Chest());
        Assert.Equal([new DecorationPutUp(Urn, Wall(0, 0))], game.Must(new PutUp(Urn, Wall(0, 0))));
        Assert.Equal((null, new StandingDecoration(Urn, IsFlipped: true)), (game.Now.DecorationAt(Room(0, 0)), game.Now.DecorationAt(Wall(0, 0))));
    }

    [Fact]
    public void SomeCanStandEverywhere()
    {
        TestGame game = All();
        foreach (int column in new[] { 0, 3, 4 }) game.Must(new PutUp(Torch, Room(column, 0)));
        Assert.Equal((3, true), (game.Now.SpotsOf(Torch).Count, game.Now.Chest().Contains(Torch)));
        Assert.Equal("fort/is-there-already", game.Refused(new PutUp(Torch, Room(3, 0))));
    }

    [Fact]
    public void WhatStoodThereGoesBackToTheChest()
    {
        TestGame game = All();
        game.Must(new PutUp(Urn, Room(3, 0)));
        game.Must(new PutUp(Tiger, Room(3, 0)));
        Assert.Equal((Tiger, true), (game.Now.DecorationAt(Room(3, 0))!.Decoration, game.Now.Chest().Contains(Urn)));
        game.Must(new TakeDown(Room(3, 0)));
        Assert.Contains(Tiger, game.Now.Chest());
        Assert.Equal("fort/no-decoration", game.Refused(new TakeDown(Room(3, 0))));
        Assert.Equal("fort/no-decoration", game.Refused(new Flip(Room(3, 0))));
    }

    [Fact]
    public void AWallNeedsRoomsOnBothSidesAndNoStair()
    {
        TestGame game = All();
        // The stair up stands at 1.78, clear of every wall.
        Assert.Equal([Wall(0, 0), Wall(1, 0), Wall(2, 0), Wall(3, 0)], game.Now.FreeSpots(Urn).Where(spot => spot.IsWall));
        Assert.DoesNotContain(game.Now.FreeSpots(Tiger), spot => spot.IsWall);
        Assert.Equal("fort/too-wide-for-wall", game.Refused(new PutUp(Tiger, Wall(3, 0))));
        Assert.Equal("fort/no-room-for-decoration", game.Refused(new PutUp(Urn, Wall(4, 0))));
        Assert.Equal("fort/no-room-for-decoration", game.Refused(new PutUp(Urn, Wall(1, 1))));
        Assert.Equal("fort/no-room-for-decoration", game.Refused(new PutUp(Urn, Room(2, 1))));

        game.Must(new OpenPlace(At(2, 1)));
        Assert.Equal("fort/no-room-for-decoration", game.Refused(new PutUp(Urn, Wall(1, 0)))); // the stair stands there by itself
        game.Must(new MoveStair(0, Much(1.5)));
        game.Must(new PutUp(Urn, Wall(1, 0)));
        game.Must(new MoveStair(0, Much(2)));
        Assert.Contains(Urn, game.Now.Chest()); // the stair stands there now
        Assert.Equal("fort/no-room-for-decoration", game.Refused(new PutUp(Urn, Wall(1, 0))));
        game.Must(new MoveStair(0, Much(2.14)));
        game.Must(new PutUp(Urn, Wall(1, 0)));
    }

    [Fact]
    public void WhenAPlaceGoesSoDoWhatStoodThereAndAtItsWalls()
    {
        TestGame game = All();
        foreach (int column in new[] { 2, 3 }) game.Must(new OpenPlace(At(column, 1)));
        game.Must(new PutUp(Urn, Wall(2, 1)));
        game.Must(new PutUp(Tiger, Room(3, 1)));
        game.Must(new PutUp(Torch, Room(2, 1)));
        game.Must(new ClosePlace(At(3, 1)));
        Assert.Equal((null, null, Torch), (game.Now.DecorationAt(Wall(2, 1)), game.Now.DecorationAt(Room(3, 1)), game.Now.DecorationAt(Room(2, 1))!.Decoration));
        Assert.Contains(Tiger, game.Now.Chest());
    }

    [Fact]
    public void ItStaysWhereItIsWhenBuildingsMove()
    {
        TestGame game = All();
        game.Must(new PutUp(Tiger, Room(0, 0)));
        game.Must(new MoveBuilding(At(0, 0), At(4, 0)));
        Assert.Equal(Tiger, game.Now.DecorationAt(Room(0, 0))!.Decoration);
    }

    private static TestGame All()
    {
        TestGame game = Rich();
        game.Do(change =>
        {
            foreach (Decoration decoration in change.Now.Defs<Decoration>()) change.Win(decoration.Key);
        });
        return game;
    }

    private static DecorationSpot Room(int column, int floor) => new(At(column, floor), IsWall: false);
    private static DecorationSpot Wall(int column, int floor) => new(At(column, floor), IsWall: true);
}
