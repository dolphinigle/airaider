using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>A woodcut in one brown ink, see-through where nothing is printed: the vines between the parts of a page, and the scenes at its ends. As wide as its place.</summary>
public sealed partial class InkPiece : Control
{
    private readonly Texture2D _print;

    /// <param name="name">In Kit/printed.</param>
    public InkPiece(string name) => (_print, MouseFilter, TextureFilter) = (Printed.Of(name), MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);

    public static float HighAt(string name, float wide) => MathF.Round(wide * Printed.Of(name).GetHeight() / Printed.Of(name).GetWidth());

    public override void _Draw() => DrawTextureRect(_print, new(Vector2.Zero, Size), false);
}
