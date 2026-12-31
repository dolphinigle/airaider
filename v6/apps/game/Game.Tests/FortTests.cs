using System.Text;
using Godot;
using Misfits.Core;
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

    /// <summary>A fort drawn with letters, the top storey first; the last lines after "-" lie under the ground.</summary>
    private static Outline Built(params string[] lines)
    {
        int ground = Array.IndexOf(lines, "-") is var at and >= 0 ? at - 1 : lines.Length - 1;
        return new(from line in lines.Where(line => line != "-").Index()
                   from room in line.Item.Index()
                   where room.Item == '#'
                   select new Place(room.Index, ground - line.Index));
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
    public void AStairHasFloorBelowAndAboveAndNeverStandsOnAnother()
    {
        Outline fort = Built(
            "  ###",
            " ####",
            "#####",
            "#####",
            "-",
            " ### ");
        List<(int Storey, int Wall)> stairs = [.. fort.Stairs()];
        Assert.Equal([-1, 0, 0, 1, 2], stairs.Select(stair => stair.Storey));
        Assert.All(stairs, stair => Assert.All(new[] { stair.Wall - 1, stair.Wall }, column => Assert.True(fort.Has(column, stair.Storey) && fort.Has(column, stair.Storey + 1))));
        Assert.DoesNotContain(stairs, stair => stairs.Contains((stair.Storey + 1, stair.Wall)));
    }

    [Fact]
    public void ANarrowTowerHasNoStair() => Assert.Empty(Built("#", "#", "#").Stairs());

    [Fact]
    public void TheHandMadeFortHasNoTwoRoomsInOnePlace()
    {
        FortView fort = HandMadeFort.View();
        Assert.Equal(fort.Rooms.Count, fort.Rooms.Select(room => room.Place).Distinct().Count());
        Assert.InRange(fort.Rooms.Count, 18, 24);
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
