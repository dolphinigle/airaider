using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>A new wound on a torn slip of paper: its name and its stars (picture midquest-8).</summary>
internal sealed partial class WoundSlip : Control
{
    private const float High = 54, Side = 40, Edge = 20, StarHigh = 30;

    public WoundSlip(KitTools kit, WoundView wound)
    {
        string name = kit.Book.Say(wound.Name);
        float wide = Words.WidthOf(name, TextSize.Strong, Weight.Heavy), star = Stars.Wide(wound.Star, StarHigh);
        (Size, MouseFilter, Rotation) = (new(wide + star + Side + 4 * Edge, High), MouseFilterEnum.Ignore, -.012f);
        AddChild(new Ornament(kit, "slip") { Size = Size });
        AddChild(new Icon(kit, "company-numbers/injuries", null) { CustomMinimumSize = Vector2.Zero, Position = new(Edge, (High - Side) / 2), Size = new(Side, Side) });
        AddChild(new Words(name, TextSize.Strong, Weight.Heavy) { Position = new(Side + 1.7f * Edge, 0), Size = new(wide, High) });
        AddChild(new StarRow(wound.Star) { Position = new(Side + wide + 2.5f * Edge, (High - StarHigh) / 2), Size = new(star, StarHigh) });
    }
}
