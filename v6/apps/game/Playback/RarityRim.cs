using Godot;
using Misfits.Core;
using Misfits.Game.Kit;

namespace Misfits.Game.Playback;

/// <summary>The printed card of a rarity, as in every list of people (ui-language.md, "Rarity"): its frame is round whatever lies on it.</summary>
internal static class RarityRim
{
    /// <summary>So much of its width is frame.</summary>
    public const float Frame = .077f;

    /// <param name="dye">None: as it is printed.</param>
    public static void Draw(CanvasItem on, Rect2 box, Star star, Color? dye = null) => on.DrawTextureRect(Printed.Of($"card-{Math.Clamp(star.Whole, 1, 5)}{(star.Halves % 2 == 1 && star.Whole < 5 ? "h" : "")}"), box, false, dye);

    /// <summary>Its colour over a painted scene: a little lighter than on paper.</summary>
    public static Color Light(int stars) => Colours.Rarity(stars).Lightened(.22f);
}

/// <summary>A face on the card of its rarity.</summary>
internal sealed partial class RarityFace : Control
{
    private readonly Star _star;
    private readonly Clipped _face;

    public RarityFace(KitTools kit, string look, Star star, Vector2 size)
    {
        (_star, Size, CustomMinimumSize, MouseFilter, TextureFilter) = (star, size, size, MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);
        float rim = MathF.Round(size.X * RarityRim.Frame);
        AddChild(_face = new(kit, look, size - new Vector2(2 * rim, 2 * rim), 5, hasGround: false) { Position = new(rim, rim) });
    }

    /// <summary>They came home with a new wound: the plain card, dyed red.</summary>
    public bool IsHurt { get; init; }

    public bool IsGrey
    {
        set
        {
            _face.IsGrey = value;
            Material = value ? Colours.Locked : null;
        }
    }

    public override void _Draw() => RarityRim.Draw(this, new(Vector2.Zero, Size), IsHurt ? Star.Lowest : _star, IsHurt ? Colours.Bad.Lightened(.25f) : null);
}
