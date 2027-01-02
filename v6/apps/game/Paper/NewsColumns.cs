using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Records;
using Misfits.Views;

namespace Misfits.Game.Paper;

/// <summary>
/// The small news at the left, the rarest on top, each with its picture. So many as fit with a flat one; what room is left makes their pictures higher, then goes to
/// what people say, and last to the engravings. What has no room is behind "and 3 more". With nothing else told in the week they stand in two columns (D-1103 point 4773).
/// </summary>
internal sealed partial class NewsColumns : Control
{
    private const float Gap = 18, MoreHigh = 46, Top = Heading.High + 8;
    private readonly KitTools _kit;
    private readonly Vector2 _column;
    private readonly Queue<EngravedView> _engravings;

    /// <param name="column">The size of one.</param>
    /// <param name="between">How far the second is from the first. None: there is one.</param>
    public NewsColumns(KitTools kit, NewspaperView paper, PaperTexts texts, PaperDoes does, Vector2 column, float? between)
    {
        (_kit, _column, _engravings, MouseFilter) = (kit, column, new(paper.Side.Where(one => one.Kind == EngravingKind.News)), MouseFilterEnum.Ignore);
        Size = between is { } apart ? new(2 * column.X + apart, column.Y) : column;
        AddChild(new Heading(kit, Line.Of("paper/news"), Size.X));
        List<(int Number, SmallNewsItem Item)> all = [];
        foreach ((int number, SmallNewsView news) in paper.News.AsEnumerable().Index())
            if (texts.News[number] is { } words) all.Add((number, new(kit, news, words, news.Says is { } says ? texts.Said.GetValueOrDefault(says.Remark) : null, () => does.Opens(number))));
        SmallNewsItem[] items = [.. all.Select(one => one.Item)];
        int first = between is null ? 0 : InTheFirst(items), shown = first + HowMany(items.AsSpan(first));
        if (between is not null) Lay(items[..first], 0, null);
        Lay(items[first..shown], between is null ? 0 : column.X + between.Value, shown < all.Count ? () => does.OpensList(all[shown].Number) : null, all.Count - shown);
        foreach (SmallNewsItem item in items[shown..]) item.QueueFree();
        if (all.Count == 0) AddChild(new Words(kit, Line.Of("paper/no-news"), TextSize.Plain) { Align = HorizontalAlignment.Center, Ink = Colours.Faint, Position = new(0, Top), Size = new(Size.X, MoreHigh) });
    }

    private float Room => _column.Y - Top;

    /// <param name="left">Where the column begins.</param>
    /// <param name="opensList">None: all of them have room.</param>
    /// <param name="hidden">So many have none.</param>
    private void Lay(SmallNewsItem[] all, float left, Action? opensList, int hidden = 0)
    {
        float wide = _column.X, top = Top, room = Room - all.Sum(item => item.HighAt(wide, SmallNewsItem.Flattest, false) + Gap) + Gap - (opensList is null ? 0 : MoreHigh);
        int drawn = all.Count(item => item.CanShow);
        float shape = drawn == 0 ? 0 : Math.Min(SmallNewsItem.Highest, SmallNewsItem.Flattest + Math.Max(0, room) / drawn / wide);
        room -= drawn * (shape - SmallNewsItem.Flattest) * wide;
        foreach (SmallNewsItem item in all)
        {
            item.Lay(wide, shape, item.CanRemark && Takes(item.HighAt(wide, shape, true) - item.HighAt(wide, shape, false)));
            item.Position = new(left, top);
            AddChild(item);
            top += item.Size.Y + Gap;
        }
        if (opensList is not null) AddChild(new WordButton(_kit, Line.Of("kit/more", ("many", Amount.Of(hidden))), opensList, size: ButtonSize.Small) { Position = new(left, top - 6), Size = new(wide, MoreHigh) });
        else if (all.Length == 0) (top, room) = (top + MoreHigh, room - MoreHigh);
        while (_engravings.TryPeek(out EngravedView? engraved))
        {
            float high = Math.Min(EngravingBox.HighAt(engraved.Kind, wide), room - Gap);
            if (high < EngravingBox.LeastHighAt(engraved.Kind, wide) || !Takes(high + Gap)) break;
            AddChild(new EngravingBox(_kit, _engravings.Dequeue()) { Position = new(left, top), Size = new(wide, high) });
            top += high + Gap;
        }

        bool Takes(float high)
        {
            if (high > room) return false;
            room -= high;
            return true;
        }
    }

    /// <summary>Half of them, and more only where the second column hasn't enough room for the rest.</summary>
    private int InTheFirst(SmallNewsItem[] all)
    {
        int first = (all.Length + 1) / 2;
        while (first > 1 && HighOf(all.AsSpan(0, first)) > Room) first--;
        while (first + HowMany(all.AsSpan(first)) < all.Length && HighOf(all.AsSpan(0, first + 1)) <= Room) first++;
        return first;
    }

    /// <summary>So many have room with a flat picture, and with the button for the others below them if there are any.</summary>
    private int HowMany(ReadOnlySpan<SmallNewsItem> all)
    {
        int many = all.Length;
        while (many > 0 && HighOf(all[..many]) > Room - (many < all.Length ? MoreHigh : 0)) many--;
        return many;
    }

    private float HighOf(ReadOnlySpan<SmallNewsItem> all)
    {
        float high = -Gap;
        foreach (SmallNewsItem item in all) high += item.HighAt(_column.X, SmallNewsItem.Flattest, false) + Gap;
        return high;
    }
}
