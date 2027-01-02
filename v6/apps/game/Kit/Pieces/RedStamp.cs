using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>Red ink on a picture, a little askew: a word in its ring (BREAKING, SENT).</summary>
public sealed partial class RedStamp : TextureRect
{
    private const float Tilt = -10;
    private const double Lands = .16;

    public RedStamp(KitTools kit, Line word, float wide, TextSize letters)
    {
        Texture2D ring = Printed.Of("stamp");
        Vector2 size = new(wide, MathF.Round(wide * ring.GetHeight() / ring.GetWidth()));
        (Texture, ExpandMode, Size, PivotOffset, RotationDegrees, MouseFilter) = (ring, ExpandModeEnum.IgnoreSize, size, size / 2, Tilt, MouseFilterEnum.Ignore);
        // On a picture the red alone would be lost.
        AddChild(new ColorRect { ShowBehindParent = true, Size = size, MouseFilter = MouseFilterEnum.Ignore, Color = Colours.Card with { A = .78f } });
        AddChild(new Words(kit, word, letters, Weight.Heavy) { Ink = Colours.Stamp, Align = HorizontalAlignment.Center, GivesWay = true, Size = size });
    }

    /// <summary>It comes down on the paper now.</summary>
    public void Land()
    {
        (Scale, Modulate) = (Vector2.One * 1.7f, new(1, 1, 1, 0));
        Tween lands = CreateTween().SetParallel();
        lands.TweenProperty(this, "scale", Vector2.One, Lands).SetTrans(Tween.TransitionType.Cubic).SetEase(Tween.EaseType.In);
        lands.TweenProperty(this, "modulate", Colors.White, Lands / 2);
    }
}
