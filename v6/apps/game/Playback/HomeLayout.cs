using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Playback;

/// <summary>
/// Where things lie as they come home: what they learned along the top, the prizes in one row along the bottom, and everything that is said between the two, so
/// that no word ever covers a prize (D-1103 point 4350).
/// </summary>
internal static class HomeLayout
{
    /// <summary>The dark strip along the bottom, where the squad's is on the way.</summary>
    public const float ShelfHigh = 214;
    private const float LearnedDown = 92, Apart = 24, Edge = 24, Clear = 12, Under = 12, Hides = .12f;

    public static readonly Rect2 Shelf = new(0, BattleStage.High - ShelfHigh, BattleStage.Wide, ShelfHigh);

    public static Rect2 Learned(int number, int all, Vector2 card)
    {
        float first = (BattleStage.Wide - all * card.X - (all - 1) * Apart) / 2;
        return new(new(first + number * (card.X + Apart), LearnedDown), card);
    }

    /// <summary>The largest cards that find room side by side; they may lie over each other's edge a little.</summary>
    public static Vector2 PrizeSize(int all) => LootCard.Sizes.FirstOrDefault(size => size.X + (all - 1) * size.X * (1 - Hides) <= RoomForPrizes, LootCard.Sizes[^1]);

    /// <summary>Up to the button.</summary>
    private static float RoomForPrizes => Button.Position.X - 2 * Edge;

    /// <summary>They stand up from the bottom of the page, over the feet of whoever stands there (D-1103, film 4).</summary>
    public static Rect2 Prize(int number, int all, Vector2 card)
    {
        float room = RoomForPrizes;
        // The more there is, the nearer it lies together, and then over each other.
        float apart = Math.Min(Apart, (room - all * card.X) / Math.Max(1, all - 1)), first = Edge + (room - all * card.X - (all - 1) * apart) / 2;
        return new(new(first + number * (card.X + apart), BattleStage.High - Under - card.Y), card);
    }

    public static Rect2 Button => new(Onward.PlaceIn(new(BattleStage.Wide, BattleStage.High)), Onward.Whole);

    /// <summary>What anybody says stays in here.</summary>
    /// <param name="card">As large as what they learned is written.</param>
    /// <param name="prizes">How high their cards are.</param>
    public static Rect2 Said(Vector2 card, float prizes)
    {
        float top = LearnedDown + card.Y + Clear;
        return new(Edge, top, BattleStage.Wide - 2 * Edge, Math.Min(Shelf.Position.Y, BattleStage.High - Under - prizes) - Clear - top);
    }
}
