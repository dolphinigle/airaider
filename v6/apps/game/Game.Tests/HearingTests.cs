using Godot;
using Misfits.Fort;
using Misfits.Game.Fort;
using Xunit;

namespace Misfits.Game.Tests;

public sealed class HearingTests
{
    private static readonly Rect2 Seen = new(0, -1000, 2000, 1000);

    [Fact]
    public void TheWholeFortIsSilentAndTheNearestViewIsLoudest()
    {
        Assert.Equal(0, Hearing.Nearness(.2f));
        Assert.InRange(Hearing.Nearness(.6f), .3f, .6f);
        Assert.Equal(1, Hearing.Nearness(FortCamera.Nearest));
    }

    [Fact]
    public void WhatIsNotOnTheScreenIsNotHeard()
    {
        Assert.Equal(0, Hearing.Strength(Seen, new(2100, -500)));
        Assert.Equal(1, Hearing.Strength(Seen, Seen.GetCenter()));
        Assert.True(Hearing.Strength(Seen, new(1900, -500)) < Hearing.Strength(Seen, new(1200, -500)));
    }

    [Theory]
    [InlineData("on each blow", "work", false)]
    [InlineData("on each blow", "work-b", true)]
    [InlineData("back and forth", "work", true)]
    [InlineData("as long as they do it", "work-b", false)]
    [InlineData("on each blow", "idle", false)]
    public void AWorkSoundsWithItsPicture(string plays, string pose, bool comes) => Assert.Equal(comes, Hearing.ComesWith(plays, pose));

    [Fact]
    public void TheSkyIsHiddenByRoomsAndByTheGround()
    {
        Spot[] rooms = [.. from column in new[] { 0, 1 } from floor in new[] { 0, 1, 2 } select new Spot(column, floor)];
        Outline fort = new(rooms, rooms);
        Assert.True(Hearing.IsUnderARoof(new(100, -1500, 2000, 1000), fort));
        Assert.False(Hearing.IsUnderARoof(new(100, -2600, 2000, 1000), fort));
        Assert.False(Hearing.IsUnderARoof(new(-500, -1500, 2000, 1000), fort));
        Assert.True(Hearing.IsUnderARoof(new(-500, 10, 9000, 1000), fort));
    }
}
