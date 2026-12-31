using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>One of the interface's coloured pieces, as high as it is told.</summary>
public sealed partial class PrintedBox : TextureRect
{
    public PrintedBox(string name, float height)
    {
        Texture = Printed.Of(name);
        CustomMinimumSize = new(MathF.Round(height * Texture.GetWidth() / Texture.GetHeight()), height);
        (ExpandMode, StretchMode) = (ExpandModeEnum.IgnoreSize, StretchModeEnum.KeepAspectCentered);
        (SizeFlagsHorizontal, SizeFlagsVertical) = (SizeFlags.ShrinkCenter, SizeFlags.ShrinkCenter);
        (MouseFilter, TextureFilter) = (MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);
    }
}
