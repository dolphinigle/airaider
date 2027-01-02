using Godot;
using Misfits.Core;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Kit.Layers;

/// <summary>
/// The one way back from every screen that fills the page (D-1103 points 4391, 4442): the same arrow at the same place, at the top left under the top bar. It
/// goes where Escape goes. A popup over a screen is closed, not gone back from: that keeps its cross at the top right.
/// </summary>
internal static class WayBack
{
    private const float Side = 52, Left = 18, Down = 6, Gap = 14;

    /// <summary>What stands beside it in the page's head begins here.</summary>
    public const float Ends = Left + Side + Gap;

    /// <summary>A page's title begins here, behind the sign of the page.</summary>
    public const float TitleFrom = Ends + Side + 12;

    /// <summary>On the whole screen.</summary>
    public static readonly Rect2 Place = new(Left, Page.TopBar + Down, Side, Side);

    /// <param name="from">So far down begins what it is put on.</param>
    public static SignButton Of(KitTools kit, Action goes, float from = 0) => new(kit, "arrow", Line.Of("kit/back"), goes, Side) { Position = Place.Position - new Vector2(0, from), Size = Place.Size };

    /// <summary>The sign of the button that opens the page, left of the page's title (D-1103 point 4607).</summary>
    public static Icon SignOf(KitTools kit, string sign, float from = 0) => new(kit, sign, null) { CustomMinimumSize = Vector2.Zero, Position = new(Ends, Place.Position.Y - from), Size = Place.Size };
}
