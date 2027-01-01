using Godot;
using Misfits.Game.Fort;
using Xunit;

namespace Misfits.Game.Tests;

/// <summary>How the pictures of a land lie (docs/design/land-and-sky.md).</summary>
public sealed class LandTests
{
    [Theory]
    [InlineData(300, 0)]
    [InlineData(345, 0)]
    [InlineData(690, .5)]
    [InlineData(2000, .62)]
    public void ARowOfFlatGroundMovesTheMoreTheNearerItIs(float row, float share) => Assert.Equal(share, new GroundRows([345, 690], null).ShareOf(row), .001f);

    [Theory]
    [InlineData(200, 0)]
    [InlineData(425, .05)]
    [InlineData(750, .41)]
    [InlineData(900, .5)]
    public void AndAsItsTableSaysWhereItIsNotFlat(float row, float share) =>
        Assert.Equal(share, new GroundRows([350, 690], [[350, 0], [500, .1f], [700, .32f], [800, .5f]]).ShareOf(row), .001f);

    [Fact]
    public void TheLandMeetsTheEndOfTheGatesFloorWhateverTheSizeOfALayer()
    {
        LandPlace place = new(960, 840, 1920 / LandPlace.PageWide, 1, 0, 722);
        foreach (float size in new[] { .95f, .8f }) Assert.Equal(840, (place with { Size = size }).Put(new(100, 722), .3f).Y, .01f);
    }

    [Fact]
    public void FarThingsGrowAndMoveLess()
    {
        LandPlace place = new(960, 700, 1, 2, 100, 700);
        Assert.Equal((2, 1), (place.ScaleOf(1), place.ScaleOf(0)));
        Assert.Equal(new Vector2(960 - 200, 700), place.Put(new(LandPlace.PageMiddle, 700), 1));
        Assert.Equal(new Vector2(960, 700), place.Put(new(LandPlace.PageMiddle, 700), 0));
    }

    /// <summary>The fort went down the page, as it does when one looks up: what is far away goes less, as it does sideways (point 4360).</summary>
    [Fact]
    public void FarThingsGoUpAndDownLess()
    {
        LandPlace place = new(960, 700, 1, 1, 0, 700) { Sunk = 100 };
        Assert.Equal(new[] { 800f, 750, 700 }, new[] { 1, .5f, 0 }.Select(share => place.Put(new(0, 700), share).Y));
    }

    /// <summary>Else the rows near the horizon would climb over each other.</summary>
    [Fact]
    public void BehindTheFortNothingGrowsPastTheNearestViewOfTheLand()
    {
        LandPlace near = new(960, 700, 1, 3, 0, 700), nearer = near with { Zoom = 9 };
        Assert.Equal((3, 9), (near.ScaleOf(1), nearer.ScaleOf(1)));
        Assert.Equal(near.ScaleOf(.5f), nearer.ScaleOf(.5f));
    }
}
