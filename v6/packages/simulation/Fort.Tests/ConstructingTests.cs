using Misfits.Core;
using Misfits.Stock;
using Misfits.Testing;
using Xunit;
using static Misfits.Fort.Tests.FortGame;

namespace Misfits.Fort.Tests;

public sealed class ConstructingTests
{
    [Fact]
    public void ABuildingIsBuiltForGoldAndGoods()
    {
        TestGame game = Started();
        Assert.Equal([new BuildingBuilt(Farm, At(3, 0))], game.PaysExactly(new Build(Farm, At(3, 0)), ("gold", 14), ("wood", 3.68)));
        Assert.Equal((Farm, 1), (game.Now.BuildingAt(At(3, 0)), game.Now.Standing(Farm)!.Tier));
        Assert.Equal(Amount.Zero, game.Now.InUse(Holdings.Prestige));
        Assert.Equal("fort/stands-already", game.Refused(new Build(Farm, At(4, 0))));
    }

    [Fact]
    public void WhatItNeedsMustStandFirst()
    {
        TestGame game = Rich();
        Assert.Equal(Refusal.Because("fort/needs-first", ("buildings", Line.Of("fort/buildings/farm/tier-1"))), game.Now.Refuse(new Build(Kitchen, At(3, 0))));
        game.Must(new Build(Farm, At(3, 0)));
        game.Must(new Build(Kitchen, At(4, 0)));
    }

    [Fact]
    public void SometimesAllAreNeededAndSometimesOneOfThem()
    {
        TestGame game = Rich();
        foreach (string needed in new[] { "mess-hall", "tavern", "bathhouse" })
        {
            Assert.Equal("fort/needs-first", game.Refused(new Build(new("laundry"), At(3, 0))));
            game.Do(change => change.Place(new(needed), tier: 1, game.Now.Openable()[0]));
        }
        game.Must(new Build(new("laundry"), At(3, 0)));

        (Line pit, Line pillory, Line tower) = (Line.Of("fort/buildings/torture-chamber/tier-1"), Line.Of("fort/buildings/pillory-hall/tier-1"), Line.Of("fort/buildings/watchtower/tier-1"));
        Assert.Equal(Refusal.Because("fort/needs-first", ("buildings", Line.Of("fort/or", ("first", Line.Of("fort/or", ("first", pit), ("next", pillory))), ("next", tower)))), game.Now.Refuse(new Build(new("captive-yard"), At(4, 0))));
        game.Do(change => change.Place(new("watchtower"), tier: 1, game.Now.Openable()[0]));
        game.Must(new Build(new("captive-yard"), At(4, 0)));
    }

    /// <summary>The tree of what needs what has no dead end, and the fort has a place for all of it.</summary>
    [Fact]
    public void EveryBuildingCanBeBuiltFromTheStart()
    {
        TestGame game = Rich();
        while (game.Now.Defs<BuildingKind>().FirstOrDefault(kind => game.Now.Standing(kind.Key) is null && CanStand(game, kind)) is { } next)
        {
            // What can stand anywhere leaves the ground to those that can't.
            game.Must(new Build(next.Key, next.Stands == Stands.OnGround ? game.Now.PlacesFor(next.Key)[0] : Dig(game, next.Stands is Stands.BelowGround or Stands.OnGroundOrBelow)));
        }
        Assert.Equal(game.Now.Defs<BuildingKind>().Count, game.Now.Buildings().Count);

        static bool CanStand(TestGame game, BuildingKind kind) => kind.Needs.All(anyOf => anyOf.Any(needed => game.Now.Standing(needed) is not null));

        static Spot Dig(TestGame game, bool isDown)
        {
            Spot where = game.Now.Openable().First(spot => isDown == spot.Floor < 0);
            game.Must(new OpenPlace(where));
            return where;
        }
    }

    [Fact]
    public void SomeStandOnlyWhereTheyBelong()
    {
        TestGame game = Rich();
        game.Must(new OpenPlace(At(3, 1)));
        game.Must(new OpenPlace(At(3, -1)));
        Assert.Equal([At(3, 0), At(4, 0)], game.Now.PlacesFor(Farm));
        Assert.Equal([At(3, -1)], game.Now.PlacesFor(Mine));
        Assert.Equal([At(3, 0), At(4, 0), At(3, -1)], game.Now.PlacesFor(Port));
        Assert.Equal([At(3, 0), At(4, 0), At(3, 1), At(3, -1)], game.Now.PlacesFor(Tavern));
        Assert.Equal("fort/on-ground-only", game.Refused(new Build(Farm, At(3, 1))));
        Assert.Equal("fort/below-ground-only", game.Refused(new Build(Mine, At(3, 0))));
        Assert.Equal("fort/not-upstairs", game.Refused(new Build(Port, At(3, 1))));
        Assert.Equal("fort/not-open", game.Refused(new Build(Tavern, At(4, 1))));
        Assert.Equal("fort/something-stands-there", game.Refused(new Build(Tavern, At(0, 0))));
    }

    [Fact]
    public void ATierOfAGathererHoldsPrestige()
    {
        TestGame game = Rich();
        game.Must(new Build(Farm, At(3, 0)));
        Assert.Equal([new TierRaised(Farm, 2)], game.PaysExactly(new RaiseTier(Farm), ("gold", 21), ("clay", 2.63), ("stone", 2.63), ("prestige", 4)));
        Assert.Equal((Much(4), Much(4)), (game.Now.Held(Holdings.Prestige), game.Now.InUse(Holdings.Prestige)));
        game.Hold(("prestige", 13), ("gold", 92), ("planks", 12.11), ("bricks", 12.11));
        game.Must(new RaiseTier(Farm));
        Assert.Equal((3, Much(13)), (game.Now.Standing(Farm)!.Tier, game.Now.PrestigeHeldBy(Farm)));
    }

    [Fact]
    public void ATierOfTheOthersHoldsNone()
    {
        TestGame game = Started();
        game.PaysExactly(new RaiseTier(Dormitory), ("gold", 21), ("clay", 2.63), ("hides", 2.63));
        Assert.Equal(Amount.Zero, game.Now.InUse(Holdings.Prestige));
    }

    [Fact]
    public void ThereAreFourTiers()
    {
        TestGame game = Rich();
        for (int tier = 2; tier <= 4; tier++) game.Must(new RaiseTier(Dormitory));
        Assert.Equal("fort/highest-tier", game.Refused(new RaiseTier(Dormitory)));
        Assert.Equal("fort/not-built", game.Refused(new RaiseTier(Farm)));
    }

    [Theory]
    [InlineData(1, 10, "wood", 2.26, 1)]
    [InlineData(2, 20, "wood", 4.95, 1)]
    [InlineData(3, 30, "planks", 7.77, 2)]
    [InlineData(6, 60, "furniture", 7.94, 3)]
    [InlineData(9, 90, "velvet", 11.84, 4)]
    [InlineData(12, 120, "velvet", 15.79, 4)]
    [InlineData(13, 130, "velvet", 17.11, 4)] // 15.79 x 13 / 12: past the last one written
    [InlineData(24, 240, "velvet", 31.58, 4)]
    public void EachFurtherRoomCostsTenGoldMore(int further, int gold, string good, double much, int tier)
    {
        TestGame game = Rich();
        for (int reached = 1; reached < tier; reached++) game.Must(new RaiseTier(Dormitory));
        for (int room = 0; room < further; room++)
        {
            Spot where = At(room % 5, -1 - room / 5);
            game.Must(new OpenPlace(where));
            if (room < further - 1) game.Must(new AddRoom(Dormitory, where));
        }
        (string, double)[] price = [("gold", gold), (good, much)];
        game.PaysExactly(new AddRoom(Dormitory, At((further - 1) % 5, -1 - (further - 1) / 5)), tier < 3 ? price : [.. price, ("rugs", much)]);
        Assert.Equal(further + 1, game.Now.RoomsOf(Dormitory).Count);
    }

    [Fact]
    public void MoreRoomsNeedAHigherTier()
    {
        TestGame game = Rich();
        game.Must(new OpenPlace(At(2, 1)));
        Assert.Equal([new RoomAdded(Dormitory, At(3, 0))], game.Must(new AddRoom(Dormitory, At(3, 0))));
        game.Must(new AddRoom(Dormitory, At(4, 0)));
        Assert.Equal(Refusal.Because("fort/needs-tier", ("tier", Amount.Of(2))), game.Now.Refuse(new AddRoom(Dormitory, At(2, 1))));
        game.Must(new RaiseTier(Dormitory));
        game.Must(new AddRoom(Dormitory, At(2, 1)));
        Assert.Equal((16, 0), (game.Now.Beds(Units.Standing.Merc), game.Now.Beds(Units.Standing.Thrall)));
        Assert.Equal("fort/one-room-only", game.Refused(new AddRoom(WorkYard, At(3, 0))));
        Assert.Equal("fort/not-built", game.Refused(new AddRoom(Prison, At(3, 0))));
    }

    [Fact]
    public void OnlyAFurtherRoomCanGo()
    {
        TestGame game = Rich();
        Assert.Equal("fort/last-room", game.Refused(new Demolish(At(0, 0))));
        Assert.Equal("fort/stays-for-good", game.Refused(new Demolish(At(1, 0))));
        Assert.Equal("fort/nothing-there", game.Refused(new Demolish(At(3, 0))));
        game.Must(new AddRoom(Dormitory, At(3, 0)));
        game.Must(new AddRoom(Dormitory, At(4, 0)));
        Amount gold = game.Held("gold");
        Assert.Equal([new RoomDemolished(Dormitory, At(0, 0))], game.Must(new Demolish(At(0, 0))));
        Assert.Equal(([At(3, 0), At(4, 0)], gold), (game.Now.RoomsOf(Dormitory), game.Held("gold")));
        Assert.True(game.Now.IsOpen(At(0, 0)));
        game.PaysExactly(new AddRoom(Dormitory, At(0, 0)), ("gold", 20), ("wood", 4.95)); // the third again, not the fourth
    }

    [Fact]
    public void MovingCostsNothingAndChangesNothingElse()
    {
        TestGame game = Started();
        Assert.Equal([new BuildingMoved(WarRoom, At(1, 1), At(4, 0))], game.Must(new MoveBuilding(At(1, 1), At(4, 0))));
        Assert.Equal((null, WarRoom), (game.Now.BuildingAt(At(1, 1)), game.Now.BuildingAt(At(4, 0))));
        game.Must(new MoveBuilding(At(4, 0), At(0, 0)));
        Assert.Equal((WarRoom, Dormitory), (game.Now.BuildingAt(At(0, 0)), game.Now.BuildingAt(At(4, 0))));
        Assert.Equal(4, game.Now.Buildings().Count);
    }

    [Fact]
    public void WhatCantStandThereDoesNotMoveThere()
    {
        TestGame game = Rich();
        game.Must(new Build(Farm, At(3, 0)));
        game.Must(new AddRoom(Dormitory, At(4, 0)));
        game.Must(new OpenPlace(At(4, 1)));
        Assert.Equal(Refusal.Because("fort/on-ground-only", ("building", Line.Of("fort/buildings/farm/tier-1"))), game.Now.Refuse(new MoveBuilding(At(1, 1), At(3, 0)))); // it would come upstairs
        Assert.Equal("fort/on-ground-only", game.Refused(new MoveBuilding(At(3, 0), At(4, 1))));
        Assert.Equal("fort/in-the-middle-only", game.Refused(new MoveBuilding(At(2, 0), At(4, 1))));
        Assert.Equal("fort/in-the-middle-only", game.Refused(new MoveBuilding(At(0, 0), At(2, 0))));
        Assert.Equal("fort/stands-there-already", game.Refused(new MoveBuilding(At(0, 0), At(4, 0))));
        Assert.Equal("fort/stands-there-already", game.Refused(new MoveBuilding(At(0, 0), At(0, 0))));
        Assert.Equal("fort/nothing-there", game.Refused(new MoveBuilding(At(4, 1), At(0, 0))));
        Assert.Equal("fort/not-open", game.Refused(new MoveBuilding(At(0, 0), At(0, 1))));
    }

    [Fact]
    public void AScenarioCanPutABuildingAnywhereItBelongs()
    {
        TestGame game = Started();
        Assert.Contains(new BuildingBuilt(Kitchen, At(4, -1)), game.Do(change => change.Place(Kitchen, tier: 3, At(4, -1))));
        Assert.Equal((Kitchen, 3), (game.Now.BuildingAt(At(4, -1)), game.Now.Standing(Kitchen)!.Tier));
        Assert.Throws<InvalidOperationException>(() => game.Do(change => change.Place(Farm, tier: 1, At(4, 1))));
        Assert.Contains(new RoomAdded(Dormitory, At(3, 0)), game.Do(change => change.Place(Dormitory, tier: 1, At(3, 0))));
        Assert.Throws<InvalidOperationException>(() => game.Do(change => change.Place(Dormitory, tier: 2, At(4, 0))));
    }
}
