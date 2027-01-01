using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Playback;

/// <summary>What somebody gets, on a small dark slip over their head: a wound with its stars, XP, gold. It rises and is gone.</summary>
internal sealed partial class GainSlip : Control
{
    private const float High = 50, Picture = 38, Edge = 12, Far = 46;
    private static readonly StyleBoxFlat Good = Plate(Colours.Gilt), Bad = Plate(Colours.OutOnDark);
    private readonly bool _isBad;
    private float _from = float.NaN;

    /// <param name="star">None: it has none.</param>
    public GainSlip(KitTools kit, string icon, string says, Star? star = null, bool isBad = false)
    {
        (_isBad, MouseFilter) = (isBad, MouseFilterEnum.Ignore);
        string all = star is { } stars ? $"{says}  {stars}★" : says;
        float wide = Words.WidthOf(all, TextSize.Plain, Weight.Heavy);
        Size = new(wide + Picture + 3 * Edge, High);
        AddChild(new Icon(kit, icon, null) { CustomMinimumSize = Vector2.Zero, Position = new(Edge, (High - Picture) / 2), Size = new(Picture, Picture) });
        AddChild(new Words(all, TextSize.Plain, Weight.Heavy) { Ink = isBad ? Colours.BadOnDark : Colours.OnDark, Position = new(Picture + 2 * Edge, 0), Size = new(wide, High) });
    }

    /// <summary>0: it has just come, 1: it is gone.</summary>
    public float Rises
    {
        set
        {
            if (float.IsNaN(_from)) _from = Position.Y;
            (Position, Modulate) = (new(Position.X, _from - Far * (1 - MathF.Pow(1 - value, 3))), new(1, 1, 1, Math.Clamp((1 - value) * 4, 0, 1)));
        }
    }

    public override void _Draw() => DrawStyleBox(_isBad ? Bad : Good, new(Vector2.Zero, Size));

    private static StyleBoxFlat Plate(Color rim)
    {
        StyleBoxFlat plate = new() { BgColor = Colours.Plate, BorderColor = rim, AntiAliasing = true, ShadowColor = Colours.Shadow, ShadowSize = 6 };
        plate.SetBorderWidthAll(2);
        plate.SetCornerRadiusAll(10);
        return plate;
    }
}
