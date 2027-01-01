using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>The tier of a building or a good: a numeral on a small hanging banner in the tier's colour (points 2208, 2643).</summary>
public sealed partial class TierBanner : Control
{
    internal static readonly string[] Numerals = ["I", "II", "III", "IV", "V", "VI"];
    private readonly int _tier;

    public TierBanner(int tier, float wide)
    {
        (_tier, MouseFilter) = (tier, MouseFilterEnum.Ignore);
        CustomMinimumSize = Size = new(wide, MathF.Round(wide * 1.55f));
    }

    public override void _Draw()
    {
        Vector2[] cloth = [Vector2.Zero, new(Size.X, 0), Size, new(Size.X / 2, Size.Y * .82f), new(0, Size.Y)];
        DrawColoredPolygon(cloth, Colours.Tier(_tier));
        DrawPolyline([.. cloth, cloth[0]], Colours.Gilt, 1.5f, true);
        Font font = Type.Of(Weight.Heavy);
        int letters = (int)(Size.X * .64f);
        DrawString(font, new(0, Size.Y * .38f + font.GetAscent(letters) * .42f), Numerals[_tier - 1], HorizontalAlignment.Center, Size.X, letters, Colours.OnDark);
    }
}
