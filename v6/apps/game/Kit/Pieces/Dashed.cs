using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>The dashed rim of what isn't there yet.</summary>
internal static class Dashed
{
    public static void Draw(CanvasItem on, Rect2 box, Color ink, float thick)
    {
        Vector2[] corners = [box.Position, new(box.End.X, box.Position.Y), box.End, new(box.Position.X, box.End.Y)];
        for (int side = 0; side < corners.Length; side++) on.DrawDashedLine(corners[side], corners[(side + 1) % corners.Length], ink, thick, 9);
    }
}
