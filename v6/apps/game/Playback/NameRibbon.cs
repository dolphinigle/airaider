using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Playback;

/// <summary>Who speaks, on a strip of their cloth over the edge of the bubble.</summary>
internal sealed partial class NameRibbon : Control
{
    private const float High = 30, Beside = 14, In = 18;
    private readonly Color _cloth;

    public NameRibbon(string name, Color cloth, float bubble)
    {
        (_cloth, MouseFilter) = (cloth, MouseFilterEnum.Ignore);
        float wide = Words.WidthOf(name, TextSize.Small, Weight.Heavy) + 2 * Beside;
        (Position, Size) = (new(Math.Min(In, (bubble - wide) / 2), -High * .62f), new(wide, High));
        AddChild(new Words(name, TextSize.Small, Weight.Heavy) { Ink = cloth.Luminance > .55f ? Colours.Ink : Colours.Card, Align = HorizontalAlignment.Center, Size = Size });
    }

    public override void _Draw()
    {
        DrawRect(new Rect2(Vector2.Zero, Size).Grow(2), Colours.Ink);
        DrawRect(new(Vector2.Zero, Size), _cloth);
    }
}
