namespace Misfits.Game.Fort.Page.Goods;

/// <summary>Where a group lies, and how large its cards are.</summary>
internal readonly record struct GroupPlace(GoodsGroup Group, int Column, float Y);

/// <summary>
/// The largest cards at which every group fits beside and under the others, so that the page never scrolls. It tries all ways to divide the page into
/// columns, and the cards of a column into ones beside each other.
/// </summary>
/// <param name="InARow">Cards beside each other in a column.</param>
internal sealed record GoodsFit(float ColumnWide, int InARow, float CardWide, float CardHigh, IReadOnlyList<GroupPlace> Places)
{
    public const float HeadHigh = 41, Between = 24, Gap = 9, RowGap = 6, SignSize = 46, SignGap = 7;
    private const float AfterHead = 8, AfterGroup = 10, Highest = 104, Lowest = 36, WidestCard = 300, WidestClosed = 440, LeastBesidePicture = 92;
    private const int MostColumns = 8, MostInARow = 12;

    /// <param name="isClosed">A closed group shows only its heading and what is in trouble.</param>
    /// <returns>None: even the smallest don't fit, which the whole game's goods do.</returns>
    public static GoodsFit? Of(IReadOnlyList<GoodsGroup> groups, Func<GoodsGroup, bool> isClosed, float wide, float high)
    {
        GoodsFit? best = null;
        float bestSize = 0;
        bool areClosed = groups.All(isClosed);
        for (int columns = 1; columns <= MostColumns; columns++)
            for (int inARow = 1; inARow <= (groups.Count == 1 ? MostInARow : 4); inARow++)
            {
                float column = Math.Min((wide - (columns - 1) * Between) / columns, inARow * (areClosed ? WidestClosed : WidestCard) + (inARow - 1) * Gap), card = (column - (inARow - 1) * Gap) / inARow;
                if (card < 120) break;
                for (float tall = Math.Min(Highest, 2 * MathF.Floor((card - LeastBesidePicture) / 2)); tall >= Lowest; tall -= 2)
                {
                    if (Dealt(groups, group => HighOf(group, isClosed(group), column, inARow, tall), columns, high) is not { } places) continue;
                    // A tall card is of little use when it is narrow, and the other way round.
                    float size = Math.Min(card / 3, tall) + Math.Min(card, 240) / 40;
                    if (size > bestSize) (best, bestSize) = (new(column, inARow, card, tall, places), size);
                    break;
                }
            }
        return best;
    }

    private static float HighOf(GoodsGroup group, bool isClosed, float column, int inARow, float card)
    {
        float head = group.HasHead ? HeadHigh + AfterHead : 0;
        if (!isClosed) return head + MathF.Ceiling(group.Goods.Count / (float)inARow) * (card + RowGap) + AfterGroup;
        int signs = group.Troubled.Count(), inALine = (int)((column + SignGap) / (SignSize + SignGap));
        return head + MathF.Ceiling(signs / (float)inALine) * (SignSize + SignGap) + AfterGroup;
    }

    /// <summary>Into so many columns, in their order, and all as even as can be.</summary>
    private static List<GroupPlace>? Dealt(IReadOnlyList<GoodsGroup> groups, Func<GoodsGroup, float> highOf, int columns, float high)
    {
        float[] highs = [.. groups.Select(highOf)];
        if (highs.Max() > high || highs.Sum() > columns * high) return null;
        for (float to = Math.Max(highs.Max(), highs.Sum() / columns); ; to = Math.Min(high, to + 8))
        {
            List<GroupPlace> places = [];
            (int column, float y) = (0, 0);
            for (int at = 0; at < groups.Count; at++)
            {
                if (y > 0 && y + highs[at] > to) (column, y) = (column + 1, 0);
                places.Add(new(groups[at], column, y));
                y += highs[at];
            }
            if (column < columns) return places;
            if (to >= high) return null;
        }
    }
}
