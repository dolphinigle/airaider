using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Records;
using Misfits.Views;

namespace Misfits.Game.Paper;

/// <summary>
/// The small news at the left, the rarest on top. All heads that fit come first; then what room is left goes to pictures, to what people say, and last to
/// the engravings. What has no room at all is behind "and 3 more".
/// </summary>
internal sealed partial class NewsColumn : Control
{
    private const float Gap = 18, MoreHigh = 46;

    public NewsColumn(KitTools kit, NewspaperView paper, PaperTexts texts, PaperDoes does, Vector2 size)
    {
        (Size, MouseFilter) = (size, MouseFilterEnum.Ignore);
        AddChild(new Heading(kit, Line.Of("paper/news"), size.X));
        float top = Heading.High + 8, room = size.Y - top;
        List<SmallNewsItem> all = [];
        for (int i = 0; i < paper.News.Count; i++)
        {
            int number = i;
            SmallNewsView news = paper.News[i];
            if (texts.News[i] is { } words) all.Add(new(kit, news, words, news.Says is { } says ? texts.Said.GetValueOrDefault(says.Remark) : null, () => does.Opens(number)));
        }
        int fit = HowMany(all, size.X, room);
        bool isCut = fit < all.Count;
        room -= all.Take(fit).Sum(item => item.HighAt(size.X, false, false) + Gap) - Gap + (isCut ? MoreHigh : 0);
        for (int i = 0; i < fit; i++)
        {
            SmallNewsItem item = all[i];
            bool hasPicture = item.CanShow && Takes(item.HighAt(size.X, true, false) - item.HighAt(size.X, false, false)), hasRemark = item.CanRemark && Takes(item.HighAt(size.X, false, true) - item.HighAt(size.X, false, false));
            item.Lay(size.X, hasPicture, hasRemark);
            item.Position = new(0, top);
            AddChild(item);
            top += item.Size.Y + Gap;
        }
        foreach (SmallNewsItem item in all.Skip(fit)) item.QueueFree();
        if (isCut) AddChild(new WordButton(kit, Line.Of("kit/more", ("many", Amount.Of(all.Count - fit))), () => does.Opens(fit), size: ButtonSize.Small) { Position = new(0, top - 6), Size = new(size.X, MoreHigh) });
        else if (all.Count == 0)
        {
            AddChild(new Words(kit, Line.Of("paper/no-news"), TextSize.Plain) { Align = HorizontalAlignment.Center, Ink = Colours.Faint, Position = new(0, top), Size = new(size.X, MoreHigh) });
            (top, room) = (top + MoreHigh, room - MoreHigh);
        }
        foreach (EngravedView engraved in paper.Side.Where(one => one.Kind == EngravingKind.News))
        {
            float high = Math.Min(EngravingBox.HighAt(engraved.Kind, size.X), room - Gap);
            if (high < EngravingBox.LeastHighAt(engraved.Kind, size.X) || !Takes(high + Gap)) break;
            AddChild(new EngravingBox(kit, engraved) { Position = new(0, top), Size = new(size.X, high) });
            top += high + Gap;
        }

        bool Takes(float high)
        {
            if (high > room) return false;
            room -= high;
            return true;
        }
    }

    private static int HowMany(List<SmallNewsItem> all, float wide, float room)
    {
        float needs = 0;
        for (int i = 0; i < all.Count; i++)
        {
            needs += all[i].HighAt(wide, false, false) + Gap;
            if (needs - Gap <= room - (i < all.Count - 1 ? MoreHigh : 0)) continue;
            // The last one may take the place the button would have had.
            return i;
        }
        return all.Count;
    }
}
