using Godot;

namespace Misfits.Game.Kit;

/// <summary>A painted frame of any size: its corners keep theirs, its sides are stretched between them.</summary>
/// <param name="Piece">Of the printed pieces.</param>
/// <param name="Cut">So much of the picture at each side is the frame.</param>
/// <param name="Edge">So wide it is drawn.</param>
internal readonly record struct Bordered(string Piece, Vector2 Cut, Vector2 Edge)
{
    public void Draw(CanvasItem on, Rect2 box, Color? light = null)
    {
        Texture2D piece = Printed.Of(Piece);
        Vector2 whole = piece.GetSize(), edge = new(Math.Min(Edge.X, box.Size.X / 2), Math.Min(Edge.Y, box.Size.Y / 2));
        float[] fromX = [0, Cut.X, whole.X - Cut.X, whole.X], fromY = [0, Cut.Y, whole.Y - Cut.Y, whole.Y];
        float[] toX = [0, edge.X, box.Size.X - edge.X, box.Size.X], toY = [0, edge.Y, box.Size.Y - edge.Y, box.Size.Y];
        for (int down = 0; down < 3; down++)
            for (int across = 0; across < 3; across++)
                on.DrawTextureRectRegion(piece, Between(toX, toY, across, down, box.Position), Between(fromX, fromY, across, down, Vector2.Zero), light ?? Colors.White);
    }

    private static Rect2 Between(float[] x, float[] y, int across, int down, Vector2 from) => new(from + new Vector2(x[across], y[down]), x[across + 1] - x[across], y[down + 1] - y[down]);
}
