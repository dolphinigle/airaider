using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>The stitched rim of what isn't there yet.</summary>
internal static class Dashed
{
    public static void Draw(CanvasItem on, Rect2 box, Color ink) => Framed.Stitched(on, box, Colors.Transparent, ink);
}
