using Misfits.Core.Tests.World;
using Xunit;

namespace Misfits.Core.Tests;

public sealed class KeptValuesTests
{
    private readonly Game _game = new();

    public KeptValuesTests()
    {
        _game.Must(new GiveJob(Game.Ann, Game.Kitchen));
        _game.Must(new GiveJob(Game.Cid, Game.Smithy));
        LookAtBoth();
    }

    [Fact]
    public void NothingChangedNothingWorkedOut() => Assert.Equal(0, WorkedOutAfter(() => { }));

    [Fact]
    public void WhatHasNothingToDoWithItWorksNothingOut() => Assert.Equal(0, WorkedOutAfter(() => _game.Must(new EarnGold(5))));

    [Fact]
    public void AWorkerRenamedIsOneRoom() => Assert.Equal(1, WorkedOutAfter(() => _game.Must(new Rename(Game.Ann, "Zed"))));

    [Fact]
    public void AnotherJobIsLookedUpForAllAndWorkedOutForOneRoom()
    {
        RoomView smithy = _game.Reading.Get(WorkModule.View, Game.Smithy);
        // The index, one pick for each of the two rooms, and the kitchen.
        Assert.Equal(4, WorkedOutAfter(() => _game.Must(new GiveJob(Game.Ben, Game.Kitchen))));
        Assert.Same(smithy, _game.Reading.Get(WorkModule.View, Game.Smithy));
    }

    [Fact]
    public void WhatHangsOnARoomIsNotLookedAtOnceTheRoomIsGone()
    {
        Derived<Id<Room>, long> output = new("output, or nothing", (reading, room) =>
            reading.Row(FortModule.Rooms, room) is null ? 0 : reading.Get(WorkModule.View, room).Output);
        Assert.Equal(5, _game.Reading.Get(output, Game.Kitchen));
        _game.Must(new Dismiss(Game.Ann));
        _game.Must(new Demolish(Game.Kitchen));
        Assert.Equal(0, _game.Reading.Get(output, Game.Kitchen));
    }

    [Fact]
    public void WhatNobodyAskedForIsDroppedTheSecondTime()
    {
        _game.Reading.DropUnused();
        _game.Output(Game.Kitchen);
        _game.Reading.DropUnused();
        _game.Reading.DropUnused();
        Assert.True(WorkedOutAfter(() => { }) > 0);
    }

    [Fact]
    public void WhatWasAskedForStays()
    {
        _game.Reading.DropUnused();
        LookAtBoth();
        _game.Reading.DropUnused();
        Assert.Equal(0, WorkedOutAfter(() => { }));
    }

    private void LookAtBoth()
    {
        _game.Output(Game.Kitchen);
        _game.Output(Game.Smithy);
    }

    private int WorkedOutAfter(Action change)
    {
        change();
        int before = _game.Reading.WorkedOut;
        LookAtBoth();
        return _game.Reading.WorkedOut - before;
    }
}
