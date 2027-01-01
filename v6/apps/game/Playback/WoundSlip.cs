using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>A new wound on a torn slip of paper: its name and its stars (picture midquest-8).</summary>
internal sealed partial class WoundSlip : Control
{
    private const float High = 54, Side = 40, Edge = 16, Teeth = 9;
    private static readonly Color Gold = new("#e59a14");

    public WoundSlip(KitTools kit, WoundView wound)
    {
        string name = kit.Book.Say(wound.Name), stars = $"{wound.Star}★";
        float wide = Words.WidthOf(name, TextSize.Strong, Weight.Heavy), star = Words.WidthOf(stars, TextSize.Strong, Weight.Heavy);
        (Size, MouseFilter, Rotation) = (new(wide + star + Side + 4 * Edge, High), MouseFilterEnum.Ignore, -.012f);
        AddChild(new Icon(kit, "company-numbers/injuries", null) { CustomMinimumSize = Vector2.Zero, Position = new(Edge, (High - Side) / 2), Size = new(Side, Side) });
        AddChild(new Words(name, TextSize.Strong, Weight.Heavy) { Position = new(Side + 1.7f * Edge, 0), Size = new(wide, High) });
        AddChild(new Words(stars, TextSize.Strong, Weight.Heavy) { Ink = Gold, Position = new(Side + wide + 2.5f * Edge, 0), Size = new(star, High) });
    }

    public override void _Draw()
    {
        List<Vector2> torn = [];
        for (float at = 0; at <= Size.X; at += Teeth * 2) torn.Add(new(at, at / Teeth % 4 == 0 ? 0 : 3));
        for (float down = 0; down <= High; down += Teeth) torn.Add(new(Size.X + (down / Teeth % 2 == 0 ? 0 : 7), down));
        for (float at = Size.X; at >= 0; at -= Teeth * 2) torn.Add(new(at, High - (at / Teeth % 4 < 2 ? 0 : 3)));
        for (float down = High; down >= 0; down -= Teeth) torn.Add(new(down / Teeth % 2 == 0 ? 0 : -7, down));
        DrawSetTransform(new(3, 5));
        DrawColoredPolygon([.. torn], Colours.Shadow with { A = .6f });
        DrawSetTransform(Vector2.Zero);
        DrawColoredPolygon([.. torn], Colours.Paper);
        DrawPolyline([.. torn, torn[0]], Colours.Ink, 2, antialiased: true);
    }
}
