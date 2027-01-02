using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Playback;
using Misfits.Views;

namespace Misfits.Game.Fortune.Reveal;

/// <summary>What was in a treasure chest, each on a card: what is ours now, and what goes back among the finds, still covered.</summary>
internal static partial class ChestCards
{
    private const float Gap = 8, EndHigh = 468;
    private const int InARow = 2;

    public static Seq<Control> Of(KitTools kit, ChestRevealed chest) =>
        chest.Ours.Select(loot => (Control)new LootCard(kit, LootSigns.GainOf(loot), LootCard.Small)).Concat(chest.StillCovered.Select(find => (Control)new CoveredCard(kit, find, LootCard.Small))).ToSeq();

    /// <summary>Where each is over the open chest, by its corner: in rows of two, the last in the middle when it is alone.</summary>
    public static Vector2 OverIt(int number, int count)
    {
        int rows = (count + InARow - 1) / InARow;
        return InRows(number, count) - new Vector2(0, rows * (LootCard.Small.Y + Gap) + 4);
    }

    /// <summary>And at the end, under it.</summary>
    public static Vector2 UnderIt(int number, int count) => InRows(number, count) + new Vector2(0, 24);

    /// <summary>All of them lie within the height of the cards beside them.</summary>
    public static float HighAtTheEnd(int count) => Math.Min(EndHigh, (count + InARow - 1) / InARow * (LootCard.Small.Y + Gap) + 24);

    private static Vector2 InRows(int number, int count)
    {
        int row = number / InARow, here = Math.Min(InARow, count - row * InARow);
        return new(((number % InARow) - here / 2f) * (LootCard.Small.X + Gap) + Gap / 2, row * (LootCard.Small.Y + Gap));
    }

    /// <summary>A find that is still covered: the small card of Fortune, as large as the others.</summary>
    private sealed partial class CoveredCard : Control
    {
        public CoveredCard(KitTools kit, FindView find, Vector2 size)
        {
            (Size, CustomMinimumSize, PivotOffset, MouseFilter) = (size, size, size / 2, MouseFilterEnum.Ignore);
            Vector2 drawn = FindCard.Small;
            float scale = Math.Min(size.X / drawn.X, size.Y / drawn.Y);
            FindCard card = new(kit, find, isLarge: false, () => { }) { MouseFilter = MouseFilterEnum.Ignore, FocusMode = FocusModeEnum.None, PivotOffset = Vector2.Zero };
            // The card itself grows under a pointer, so it is the sheet under it that is made smaller.
            Control sheet = new() { MouseFilter = MouseFilterEnum.Ignore, Scale = Vector2.One * scale, Position = (size - drawn * scale) / 2 };
            sheet.AddChild(card);
            AddChild(sheet);
        }
    }
}
