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
        // Of its drawn shape in width; what it is longer, its plain sides are.
        Drawn cloth = Drawn.Of("tier-banner");
        cloth.Print(this, new(Vector2.Zero, Size), new(Colours.Tier(_tier), Colours.Gilt, default), Size.X / cloth.WidthAt(1));
        Font font = Type.Of(Weight.Heavy);
        int letters = (int)(Size.X * .64f);
        DrawString(font, new(0, Size.Y * .38f + font.GetAscent(letters) * .42f), Numerals[_tier - 1], HorizontalAlignment.Center, Size.X, letters, Colours.OnDark);
    }
}
