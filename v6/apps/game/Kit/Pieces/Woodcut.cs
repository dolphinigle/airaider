using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>A woodcut in colour on the paper it lies on: what is white in it is paper. As large as it fits, standing on the ground of its place.</summary>
public sealed partial class Woodcut : Control
{
    /// <summary>For any picture of this kind.</summary>
    internal static readonly CanvasItemMaterial Ink = new() { BlendMode = CanvasItemMaterial.BlendModeEnum.Mul };
    private readonly Texture2D _print;

    /// <param name="name">In Kit/printed.</param>
    public Woodcut(string name) => (_print, Material, MouseFilter, TextureFilter) = (Printed.Of(name), Ink, MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);

    public override void _Draw()
    {
        Vector2 whole = _print.GetSize(), size = whole * Math.Min(Size.X / whole.X, Size.Y / whole.Y);
        DrawTextureRect(_print, new(new((Size.X - size.X) / 2, Size.Y - size.Y), size), false);
    }
}
