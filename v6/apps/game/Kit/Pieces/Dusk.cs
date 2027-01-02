using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>Behind what stands on the painted fort without a panel of its own (D-1103 point 4741): black from nothing in a straight line, and never darker than this.</summary>
internal static class Dusk
{
    private static readonly Color None = Colors.Black with { A = 0 }, Darkest = Colors.Black with { A = .6f };

    /// <param name="over">It comes from the left over so much of this, and is as dark as it gets on the rest.</param>
    public static void FromLeft(CanvasItem on, Rect2 where, float over)
    {
        (float left, float dark, float top, float foot) = (where.Position.X, where.Position.X + over, where.Position.Y, where.End.Y);
        on.DrawPolygon([new(left, top), new(dark, top), new(dark, foot), new(left, foot)], [None, Darkest, Darkest, None]);
        on.DrawRect(new(dark, top, where.End.X - dark, where.Size.Y), Darkest);
    }

    public static void FromAbove(CanvasItem on, Rect2 where, float over)
    {
        (float left, float right, float top, float dark) = (where.Position.X, where.End.X, where.Position.Y, where.Position.Y + over);
        on.DrawPolygon([new(left, top), new(right, top), new(right, dark), new(left, dark)], [None, None, Darkest, Darkest]);
        on.DrawRect(new(left, dark, where.Size.X, where.End.Y - dark), Darkest);
    }
}
