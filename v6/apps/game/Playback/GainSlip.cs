using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;

namespace Misfits.Game.Playback;

/// <summary>What somebody gets, on a small dark slip over their head: a wound with its stars, XP, gold. It rises and is gone.</summary>
internal sealed partial class GainSlip : Control
{
    private const float High = 54, Picture = 36, Edge = 18, Far = 46, StarHigh = 28;
    private float _from = float.NaN;

    /// <param name="star">None: it has none.</param>
    public GainSlip(KitTools kit, string icon, string says, Star? star = null, bool isBad = false)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        float wide = Words.WidthOf(says, TextSize.Plain, Weight.Heavy), row = star is { } many ? Stars.Wide(many, StarHigh) + Edge / 2 : 0;
        Size = new(wide + row + Picture + 3 * Edge, High);
        AddChild(new Ornament(kit, isBad ? "plate-red" : "plate") { Size = Size });
        AddChild(new Icon(kit, icon, null) { CustomMinimumSize = Vector2.Zero, Position = new(Edge, (High - Picture) / 2), Size = new(Picture, Picture) });
        AddChild(new Words(says, TextSize.Plain, Weight.Heavy) { Ink = isBad ? Colours.BadOnDark : Colours.OnDark, Position = new(Picture + 2 * Edge, 0), Size = new(wide, High) });
        if (star is { } stars) AddChild(new StarRow(stars) { Position = new(Picture + 2.5f * Edge + wide, (High - StarHigh) / 2), Size = new(row, StarHigh) });
    }

    /// <summary>0: it has just come, 1: it is gone.</summary>
    public float Rises
    {
        set
        {
            if (float.IsNaN(_from)) _from = Position.Y;
            (Position, Modulate) = (new(Position.X, _from - Far * Curves.Lands(value)), new(1, 1, 1, Math.Clamp((1 - value) * 4, 0, 1)));
        }
    }
}
