using System.Text;
using Godot;
using Misfits.Fort;
using Misfits.Game.Fort;
using Misfits.Game.Pictures;
using Misfits.Media;
using Xunit;

namespace Misfits.Game.Tests;

public sealed class FortTests
{
    /// <summary>A tier with every roof, all of one size.</summary>
    private sealed class OneTier : IMediaSource
    {
        private static readonly string[] Roofs = [.. from kind in new[] { "crown", "slope", "vale" } from wide in Enumerable.Range(1, 5) from design in new[] { "", "b" } select $"\"{kind}-{wide}{design}\": [1440, 700, 0, 700]"];

        public MediaFile? Find(string key) => new(0, 0, () => Encoding.UTF8.GetBytes("{\"pieces\": {" + string.Join(", ", key.EndsWith("/shared", StringComparison.Ordinal) ? [] : Roofs) + "}}"));
    }

    /// <summary>A fort drawn with letters, the top storey first, # a room and o an empty place; the last lines after "-" lie under the ground.</summary>
    private static Outline Built(params string[] lines)
    {
        int ground = Array.IndexOf(lines, "-") is var at and >= 0 ? at - 1 : lines.Length - 1;
        Spot[] all = [.. from line in lines.Where(line => line != "-").Index()
                         from room in line.Item.Index()
                         where room.Item is '#' or 'o'
                         select new Spot(room.Index, ground - line.Index)];
        return new(all, all.Where(where => lines.Where(line => line != "-").ElementAt(ground - where.Floor)[where.Column] == '#'));
    }

    private static IReadOnlyList<Roof> RoofsOf(Outline outline) => Roofs.Of(outline, new(new Tables(new OneTier()), 3, hasSnow: false));

    [Fact]
    public void ARoofLeansOnWhatIsTallerBesideIt()
    {
        IReadOnlyList<Roof> roofs = RoofsOf(Built(
            " #   ",
            " # # ",
            "#####"));
        Assert.Equal(["slope-1", "crown-1", "vale-1", "crown-1", "slope-1"], roofs.Select(roof => roof.Name.TrimEnd('b')));
        // Drawn leaning to the left, so what leans to the right is turned round.
        Assert.Equal([true, false, false, false, false], roofs.Select(roof => roof.IsFlipped));
        Assert.Equal([0, 2, 0, 1, 0], roofs.Select(roof => roof.Storey));
    }

    [Fact]
    public void TwoRoofsOfOneKindLookDifferent()
    {
        IReadOnlyList<Roof> roofs = RoofsOf(Built(
            "# #",
            "###"));
        Assert.Equal(["crown-1", "crown-1b"], roofs.Where(roof => roof.IsCrown).Select(roof => roof.Name).Order());
    }

    [Fact]
    public void AWidePartHasSeveralRoofs() => Assert.Equal([5, 5, 2], RoofsOf(Built("############")).Select(roof => roof.Count));

    [Fact]
    public void ACellarHasNoRoof() => Assert.Equal([1, 1], RoofsOf(Built("# #", "-", "###")).Select(roof => roof.Count));

    [Fact]
    public void AnEmptyPlaceHasAFloorButNoRoof() => Assert.Equal([1], RoofsOf(Built("#o")).Select(roof => roof.Count));

    [Fact]
    public void OneWalksByTheStairs()
    {
        Outline fort = Built(
            "##",
            "##");
        Flight stair = new(0, 1);
        Way way = Way.Between(fort, [stair], (new(0, 0), new(300, 0)), (new(0, 1), new(300, -FortLayout.Storey)))!;
        Assert.Equal((new(300, -FortLayout.Storey), true), way.After(way.Length));
        Assert.True(way.Length > 2 * (FortLayout.Column - 300));
        Assert.False(way.After(400).GoesLeft);
    }

    [Fact]
    public void NobodyWalksWhereNothingLeads()
    {
        Outline fort = Built(
            "##",
            "# #");
        Assert.Null(Way.Between(fort, [], (new(0, 0), new(300, 0)), (new(0, 1), new(300, -FortLayout.Storey))));
        Assert.Null(Way.Between(fort, [], (new(0, 0), new(300, 0)), (new(2, 0), new(4000, 0))));
    }

    [Fact]
    public void WhatIsUnderThePointerStaysThereWhenTheCameraComesNearer()
    {
        Vector2 page = new(1920, 1080), pointer = new(300, 900);
        FortCamera before = new(new(4000, -1000), .2f), after = before.Zoomed(1.15f, pointer, page, .1f);
        Vector2 At(FortCamera camera) => camera.Middle + (pointer - page / 2) / camera.Scale;
        Assert.True(At(before).DistanceTo(At(after)) < .5f);
        Assert.True(after.Scale > before.Scale);
    }

    [Theory]
    [InlineData(-90_000)]
    [InlineData(90_000)]
    public void TheCameraNeverLooksPastThePaintedLand(float far)
    {
        Rect2 painted = new(-10_000, -9_000, 28_000, 15_000);
        Vector2 page = new(1920, 1080);
        Assert.True(painted.Grow(1).Encloses(new FortCamera(new(far, far), .12f).Within(painted, page).View(page)));
    }

    [Fact]
    public void AllOfTheFortFitsIntoTheFreePartOfThePage()
    {
        Rect2 all = new(-200, -4500, 8400, 6200), free = new(140, 80, 1500, 640);
        Vector2 page = new(1920, 1080);
        FortCamera camera = FortCamera.Showing(all, free, page);
        Rect2 seen = new(camera.OnPage(all.Position, page), all.Size * camera.Scale);
        Assert.True(free.Grow(.5f).Encloses(seen));
        Assert.True(seen.GetCenter().DistanceTo(free.GetCenter()) < .5f);
    }

    [Fact]
    public void APictureIsCutWithoutBeingStretched()
    {
        Stroke whole = new("wall", new(100, 100, 50, 200), false, Colors.White), cut = whole with { Cut = new(0, 150, 500, 60) };
        Assert.Equal(new Rect2(100, 150, 50, 60), cut.Seen);
        Assert.Equal(whole.Box, cut.Box);
    }
}
