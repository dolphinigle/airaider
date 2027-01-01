using Misfits.Game.Fort.Page.Build;
using Xunit;

namespace Misfits.Game.Tests;

/// <summary>How something new comes to the fort (D-1103 point 4366).</summary>
public sealed class ComingTests
{
    [Fact]
    public void TheClothFallsHidesThePlaceWhileItChangesAndIsGoneAtTheEnd()
    {
        Coming how = Coming.Building;
        Assert.Equal(0, Shape.Drape(0).High);
        for (double now = .4; now <= how.Changes; now += .02)
        {
            Shape cloth = Shape.Drape((float)((now - how.Drape!.Falls) / how.Drape.Lasts));
            Assert.True(cloth is { Wide: > .93f, High: > .92f, Across: 0 }, $"at {now:0.00} it is {cloth}");
        }
        Assert.True(Shape.Drape(1).Across > 1);
        Assert.True(how.Drape!.Opens <= how.Changes && how.Changes < how.Lands && how.Drape.Falls + how.Drape.Lasts <= how.Lasts);
        Assert.All(how.Heard.Select(one => one.At).Concat(how.Flies.Select(one => one.At)), at => Assert.InRange(at, 0, how.Lasts));
    }

    [Fact]
    public void WhatHasComeStandsStillAsItIsPainted() => Assert.Equal(new(1, 1), Shape.Landing(1));
}
