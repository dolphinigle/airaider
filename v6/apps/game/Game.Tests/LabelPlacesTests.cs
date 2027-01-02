using Godot;
using Misfits.Game.Kit.Layers;
using Xunit;

namespace Misfits.Game.Tests;

/// <summary>The labels of the darkened screen (D-1103 points 4543, 4547, 4571).</summary>
public sealed class LabelPlacesTests
{
    private static readonly Vector2 Screen = new(1920, 1080);

    [Fact]
    public void AThingInACornerHasItsLabelOnTheScreen()
    {
        foreach (Rect2 square in new Rect2[] { new(0, 0, 70, 70), new(1850, 0, 70, 70), new(0, 1010, 70, 70), new(1850, 1010, 70, 70) })
        {
            LabelPlace place = Assert.Single(LabelPlaces.Of(Screen, [square], [new Vector2(300, 50)], []))!;
            Assert.True(new Rect2(Vector2.Zero, Screen).Encloses(place.Label), $"{square}: {place.Label}");
            Assert.False(place.Label.Intersects(square), $"{square}: {place.Label}");
        }
    }

    /// <summary>A whole menu that opens at once, one under the other at the left edge.</summary>
    [Fact]
    public void ManyBelowEachOtherDontCoverEachOther() => Free([.. Enumerable.Range(0, 12).Select(at => new Rect2(5, 54 + at * 64, 74, 74))], new(430, 50));

    /// <summary>The page on which a person is made, as in the mock (E-0807).</summary>
    [Fact]
    public void ThePartsOfAPageAreAllNamed() => Free(
        [new(845, 27, 643, 160), new(845, 202, 349, 313), new(845, 530, 980, 130), new(1230, 202, 260, 313), new(1510, 27, 350, 500), new(172, 680, 434, 170), new(990, 680, 836, 170), new(634, 583, 333, 333), new(1184, 866, 448, 107)],
        new(260, 50));

    private static void Free(Rect2[] squares, Vector2 label)
    {
        LabelPlace?[] places = LabelPlaces.Of(Screen, squares, [.. squares.Select(_ => (Vector2?)label)], []);
        foreach ((int at, LabelPlace? place) in places.Index())
        {
            // On its own square, if need be: there is no doubt then what it speaks of.
            Assert.DoesNotContain(squares.Where((_, one) => one != at), square => square.Intersects(place!.Label));
            Assert.DoesNotContain(places, other => other != place && other!.Label.Intersects(place!.Label));
        }
    }
}
