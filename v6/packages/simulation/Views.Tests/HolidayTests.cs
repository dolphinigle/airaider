using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Week;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

/// <summary>The Holiday Room from inside: its places, who waits for one, and the swap.</summary>
public sealed class HolidayTests
{
    private static readonly Key<BuildingKind> Room = new("holiday-room");
    private readonly TestGame _game = New();

    /// <summary>At the second tier, with its first place.</summary>
    public HolidayTests() => _game.Do(change => change.Place(Room, 2, change.Now.Openable()[^1]));

    [Fact]
    public void EveryPlaceOfATierThatCanBeBuiltIsThereAndTheLaterOnesSayWhen()
    {
        HolidayView room = _game.Now.HolidayView();
        Assert.Equal([(1, null), (2, 3), (3, 4)], room.Places.Select(place => (place.Number, place.FromTier)));
        Assert.Equal((0, 1, Share.Percent(90)), (room.Taken, room.Open, room.Saves));
    }

    [Fact]
    public void TheOthersWaitTheLongestIdleFirstAndNoThrallsUntilTheyMayCome()
    {
        _game.Joins(Standing.Thrall);
        Id<Unit> ann = _game.Joins(Standing.Merc), bob = _game.Joins(Standing.Merc);
        _game.Must(new EndWeek());
        _game.Must(new EndWeek());
        Id<Unit> cid = _game.Joins(Standing.Merc);
        HolidayView room = _game.Now.HolidayView();
        GuestView guest = Assert.Single(room.Places[0].Guests);
        Assert.Equal((ann, 2, false), (guest.Who.Unit, guest.Weeks, guest.IsHalf));
        Assert.Equal([(bob, 2), (cid, 0)], room.Idle.Select(one => (one.Who.Unit, one.Weeks)));
    }

    [Fact]
    public void OneIsSwappedForAnother()
    {
        Id<Unit> ann = _game.Joins(Standing.Merc), bob = _game.Joins(Standing.Merc);
        _game.Must(_game.Now.HolidayView().Places[0].ToVacation(bob, inPlaceOf: ann));
        HolidayView room = _game.Now.HolidayView();
        Assert.Equal((bob, ann), (Assert.Single(room.Places[0].Guests).Who.Unit, Assert.Single(room.Idle).Who.Unit));
    }

    /// <summary>They are idle as well, and the gate takes its guards from the idle.</summary>
    [Fact]
    public void WhoeverIsOnVacationIsSeenThereAndNotAtTheGate()
    {
        Id<Unit> ann = _game.Joins(Standing.Merc), bob = _game.Joins(Standing.Merc);
        Assert.Equal((ann, bob), (Seen(Room), Seen(new("gate"))));

        Id<Unit> Seen(Key<BuildingKind> building) => Assert.Single(_game.Now.InRoom(_game.Now.RoomsOf(building).First())).Unit;
    }

    [Fact]
    public void TwoThrallsShareAPlace()
    {
        TestGame game = With(Room, 2, new Key<UpgradeKind>("holiday-room/thralls-welcome"));
        Id<Unit> dag = game.Joins(Standing.Thrall), eve = game.Joins(Standing.Thrall);
        VacationPlaceView place = game.Now.HolidayView().Places[0];
        Assert.Equal([(dag, true), (eve, true)], place.Guests.Select(guest => (guest.Who.Unit, guest.IsHalf)));
        Assert.False(place.HasHalf);
    }
}
