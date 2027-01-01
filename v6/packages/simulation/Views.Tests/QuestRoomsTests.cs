using Misfits.Core;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Quests;
using Misfits.TestCompany;
using Misfits.Testing;
using Xunit;

namespace Misfits.Views.Tests;

/// <summary>The War Room and the Arsenal from inside.</summary>
public sealed class QuestRoomsTests
{
    private static readonly Key<BuildingKind> WarRoom = new("war-room"), Arsenal = new("arsenal");
    private static readonly Key<LootRow> Relic = new("relic");

    [Fact]
    public void AMixShowsTheCardsOfTheNextBoard()
    {
        TestGame game = Company.With(WarRoom, 2, new Key<UpgradeKind>("war-room/region-map"));
        Assert.Equal([1, 1, 2, 2], Chosen(game).Skulls);
        Assert.Equal(game.Now.CardsToDeal().Count, Chosen(game).Skulls.Count);
        game.Must(new SetMix(Room(game).Mixes[0].Mix));
        Assert.Equal([1, 1, 1, 1], Chosen(game).Skulls);
        Assert.Equal([1, 2, 3], Room(game).Mixes.Index().Where(one => one.Item.WhyNot is null).Select(one => one.Index + 1));
        Assert.Equal(4, Room(game).Mixes[^1].StaysFrom);
        Assert.Equal([1, 2, 3, 3, 4], Room(game).Mixes[^1].Skulls);
    }

    [Fact]
    public void ARewardIsHuntedForOrLeftOutNeverBoth()
    {
        TestGame plain = Company.With(WarRoom, 2);
        Assert.Equal((null, null), (Room(plain).Wanted, Room(plain).Unwanted));
        TestGame game = Company.With(WarRoom, 3, new("war-room/scout-reports"), new("war-room/captain-s-orders"));
        Assert.Equal((4, Share.Percent(80)), (Room(game).Wanted, Room(game).Unwanted));
        game.Must(new LookFor(Relic, true));
        Assert.Equal((true, false), Wish());
        game.Must(new DoNotLookFor(Relic));
        Assert.Equal((false, true), Wish());

        (bool, bool) Wish() => Room(game).Wishes.First(wish => wish.Kind == Relic) is var wish ? (wish.IsWanted, wish.IsUnwanted) : default;
    }

    [Fact]
    public void TheArsenalShowsEveryItemThereOrLocked()
    {
        TestGame game = Company.With(Arsenal, 2);
        ArsenalView room = Inside(game, Arsenal).Arsenal!;
        Assert.Equal(game.Now.Defs<BattleItem>().Count(), room.Items.Count);
        Assert.Equal(game.Now.OpenBattleItems().Select(item => item.Key).Order(), room.Items.Where(item => item.IsOpen).Select(item => item.Item).Order());
        Assert.Equal(0, room.Fewer.Parts % Share.Percent(1).Parts);
        Assert.InRange(room.Fewer.Parts, 1, Share.Percent(50).Parts);
        Assert.Null(Inside(game, Arsenal).WarRoom);
    }

    private static MixView Chosen(TestGame game) => Assert.Single(Room(game).Mixes, mix => mix.IsChosen);
    private static WarRoomView Room(TestGame game) => Inside(game, WarRoom).WarRoom!;
    private static InsideView Inside(TestGame game, Key<BuildingKind> building) => game.Now.InsideView(building, game.Now.FortPageView(null), null);
}
