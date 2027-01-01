using Godot;
using Misfits.Game.Battle;

namespace Misfits.Game.Playback;

/// <summary>
/// Where things lie as they come home: what they learned along the top, the prizes in one row along the bottom, and everything that is said between the two, so
/// that no word ever covers a prize (D-1103 point 4350).
/// </summary>
internal static class HomeLayout
{
    /// <summary>The dark strip along the bottom, where the squad's is on the way.</summary>
    public const float ShelfHigh = 214;
    private const float LearnedDown = 92, Apart = 24, Edge = 24, Clear = 12;

    public static readonly Rect2 Shelf = new(0, BattleStage.High - ShelfHigh, BattleStage.Wide, ShelfHigh);

    public static Rect2 Learned(int number, int all, Vector2 card)
    {
        float first = (BattleStage.Wide - all * card.X - (all - 1) * Apart) / 2;
        return new(new(first + number * (card.X + Apart), LearnedDown), card);
    }

    /// <param name="button">How wide the button beside them is.</param>
    public static Rect2 Prize(int number, int all, Vector2 card, float button)
    {
        float room = BattleStage.Wide - button - 3 * Edge;
        // The more there is, the nearer it lies together, and then over each other.
        float apart = Math.Min(Apart, (room - all * card.X) / Math.Max(1, all - 1)), first = Edge + (room - all * card.X - (all - 1) * apart) / 2;
        return new(new(first + number * (card.X + apart), Shelf.Position.Y + (ShelfHigh - card.Y) / 2), card);
    }

    public static Rect2 Button(Vector2 size) => new(new(BattleStage.Wide - Edge - size.X, Shelf.Position.Y + (ShelfHigh - size.Y) / 2), size);

    /// <summary>What anybody says stays in here.</summary>
    /// <param name="card">As large as what they learned is written.</param>
    public static Rect2 Said(Vector2 card)
    {
        float top = LearnedDown + card.Y + Clear;
        return new(Edge, top, BattleStage.Wide - 2 * Edge, Shelf.Position.Y - Clear - top);
    }
}
