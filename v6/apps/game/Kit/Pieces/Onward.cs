using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>
/// The button of every screen that only waits until the player has seen enough: the same size, the same look and the same place at the bottom right (D-1103 point 4479).
/// Boxes and the menu have their own buttons, and so has a page on which there is something to decide.
/// </summary>
public static class Onward
{
    private const float FromRight = 36, FromBottom = 30;
    public static readonly Vector2 Whole = new(320, (float)ButtonSize.Onward);

    public static WordButton Of(KitTools kit, Line says, Action goesOn) => new(kit, says, goesOn, Deed.Main, ButtonSize.Onward) { Size = Whole };

    /// <param name="page">How large the screen is.</param>
    public static Vector2 PlaceIn(Vector2 page) => page - Whole - new Vector2(FromRight, FromBottom);
}
