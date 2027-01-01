using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>The tier of a building that stands, as a round seal on its sign (point 2818).</summary>
public sealed partial class TierSeal : Control
{
    private readonly int _tier;

    public TierSeal(int tier, float side)
    {
        (_tier, MouseFilter) = (tier, MouseFilterEnum.Ignore);
        CustomMinimumSize = Size = new(side, side);
        TextureFilter = TextureFilterEnum.LinearWithMipmaps;
    }

    public override void _Draw()
    {
        float half = Size.X / 2;
        DrawTextureRect(Printed.Of("wax-pale"), new(Vector2.Zero, Size), false, Colours.Tier(_tier).Lightened(.25f));
        Font font = Type.Of(Weight.Heavy);
        int letters = (int)(Size.X * .46f);
        DrawString(font, new(0, half + font.GetAscent(letters) * .36f), TierBanner.Numerals[_tier - 1], HorizontalAlignment.Center, Size.X, letters, Colours.Card);
    }
}
