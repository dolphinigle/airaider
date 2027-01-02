using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>The two short chains a wooden board hangs from.</summary>
internal static class Chains
{
    private const int Links = 4;
    private const float LinkHigh = 15;

    /// <param name="board">Where the board is.</param>
    /// <param name="from">How high they begin.</param>
    public static void Draw(CanvasItem on, Rect2 board, float from)
    {
        foreach (Vector2 ring in new[] { WoodenBoard.LeftRing, WoodenBoard.RightRing })
        {
            float to = board.Position.Y + board.Size.Y * ring.Y;
            for (int link = 0; link < Links; link++)
            {
                // Every second link is seen from its side. The last one goes through the ring.
                Texture2D drawn = Printed.Of(link % 2 == 1 ? "link-side" : "link-front");
                Vector2 size = drawn.GetSize() * LinkHigh / drawn.GetHeight();
                on.DrawTextureRect(drawn, new(new Vector2(board.Position.X + board.Size.X * ring.X, Mathf.Lerp(from, to, (float)link / (Links - 1))) - size / 2, size), false);
            }
        }
    }
}
