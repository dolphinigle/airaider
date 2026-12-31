using Misfits.Game.Pictures;
using Xunit;

namespace Misfits.Game.Tests;

public sealed class PixelsTests
{
    private static readonly byte[] Red = [200, 0, 0, 255];
    private static readonly byte[] Blue = [0, 0, 100, 255];
    private static readonly byte[] OldGround = [255, 0, 255, 0];

    [Fact]
    public void FourPointsBecomeTheirMean() => Assert.Equal([100, 0, 50, 255], Pixels.Halve([.. Red, .. Blue, .. Blue, .. Red], 2, 2));

    [Fact]
    public void ClearPointsGiveNoColour() => Assert.Equal([200, 0, 0, 64], Pixels.Halve([.. Red, .. OldGround, .. OldGround, .. OldGround], 2, 2));

    [Fact]
    public void AnOddSideKeepsItsLastPoints() => Assert.Equal([.. Red, .. Blue], Pixels.Halve([.. Red, .. Red, .. Blue], 3, 1));

    [Fact]
    public void AClearPointBesideASolidOneTakesItsColourAndStaysClear()
    {
        byte[] row = [.. Red, .. OldGround, .. OldGround];
        Pixels.MendEdges(row, 3, 1);
        Assert.Equal([.. Red, 200, 0, 0, 0, 0, 0, 0, 0], row);
    }
}
