using Misfits.Game.Pictures;
using Xunit;

namespace Misfits.Game.Tests;

public sealed class BudgetTests
{
    [Theory]
    [InlineData(1.5f, 1)]
    [InlineData(0.51f, 1)]
    [InlineData(0.5f, 2)]
    [InlineData(0.26f, 2)]
    [InlineData(0.25f, 4)]
    [InlineData(0.01f, 8)]
    public void APictureIsOpenAsLargeAsItIsDrawnButNotTwiceAsLarge(float drawn, int shrink) => Assert.Equal(shrink, Copy.ShrinkFor(drawn));

    [Fact]
    public void WhenAllFitsNobodyGivesWay() =>
        Assert.Equal([1, 1], Budget.Shrinks([Square("a", 100, 1), Square("b", 100, 1)], most: 80_000));

    [Fact]
    public void TheSmallestOnTheScreenGivesWayFirst() =>
        Assert.Equal([1, 2, 1], Budget.Shrinks([Square("a", 100, 1), Square("b", 100, 0.6f), Square("c", 100, 0.9f)], most: 90_000 + 1));

    [Fact]
    public void WhatIsKeptNeverGivesWay() =>
        Assert.Equal([1, 8], Budget.Shrinks([Square("a", 100, 0.6f) with { Kept = true }, Square("b", 100, 1)], most: 40_000));

    [Fact]
    public void APictureShownTwiceTakesItsRoomOnce() =>
        Assert.Equal([1, 1], Budget.Shrinks([Square("a", 100, 1), Square("a", 100, 1)], most: 40_000));

    private static Wish Square(string key, int side, float drawn) => new(key, side, side, drawn, Kept: false);
}
