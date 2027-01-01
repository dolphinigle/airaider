using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>A new wound on a torn slip of paper: its name and its stars (picture midquest-8).</summary>
internal sealed partial class WoundSlip : Control
{
    private const float High = 54, Side = 40, Edge = 20;
    private static readonly Color Gold = new("#e59a14");

    public WoundSlip(KitTools kit, WoundView wound)
    {
        string name = kit.Book.Say(wound.Name), stars = $"{wound.Star}★";
        float wide = Words.WidthOf(name, TextSize.Strong, Weight.Heavy), star = Words.WidthOf(stars, TextSize.Strong, Weight.Heavy);
        (Size, MouseFilter, Rotation) = (new(wide + star + Side + 4 * Edge, High), MouseFilterEnum.Ignore, -.012f);
        AddChild(new Ornament(kit, "slip") { Size = Size });
        AddChild(new Icon(kit, "company-numbers/injuries", null) { CustomMinimumSize = Vector2.Zero, Position = new(Edge, (High - Side) / 2), Size = new(Side, Side) });
        AddChild(new Words(name, TextSize.Strong, Weight.Heavy) { Position = new(Side + 1.7f * Edge, 0), Size = new(wide, High) });
        AddChild(new Words(stars, TextSize.Strong, Weight.Heavy) { Ink = Gold, Position = new(Side + wide + 2.5f * Edge, 0), Size = new(star, High) });
    }
}
