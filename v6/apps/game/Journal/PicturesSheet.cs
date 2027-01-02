using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Journal;

/// <summary>What a list is looked through by, at its left.</summary>
/// <param name="Key">None: all.</param>
/// <param name="Found">None: nothing of it is found, and it doesn't say what it is.</param>
internal sealed record IndexLine(string? Key, string Name, string? Sign, int Found);

/// <summary>A page of pictures with its index, and what turns to the other pages. Nothing scrolls.</summary>
internal sealed partial class PicturesSheet : Control
{
    private const float IndexWide = 280, TwoWide = 400, LineHigh = 46, Gap = 10, Between = 14, BarHigh = 56;
    private const int MostInOne = 25;

    /// <summary>How many lie on a page, by what it is.</summary>
    private static (int Columns, int Rows) Grid(JournalChapter chapter) => chapter switch
    {
        JournalChapter.People or JournalChapter.Relics => (4, 4),
        JournalChapter.Places => (4, 5),
        JournalChapter.Events => (3, 5),
        _ => (4, 5),
    };

    public static int OnPage(JournalChapter chapter) => Grid(chapter).Columns * Grid(chapter).Rows;

    /// <param name="all">What belongs here, in its order; what isn't found yet too.</param>
    /// <param name="index">Empty: there is none.</param>
    public PicturesSheet(KitTools kit, JournalWords words, ChapterFinds finds, IReadOnlyList<JournalEntry> all, IReadOnlyList<IndexLine> index, JournalAt at, Vector2 size, Action<JournalEntry> picks, Action<string?> looksThrough, Action<int> turns)
    {
        (Size, MouseFilter) = (size, MouseFilterEnum.Ignore);
        float left = index.Count == 0 ? 0 : Index(kit, index, at.Topic, size.Y, looksThrough) + Between;
        (int columns, int rows) = Grid(finds.Contents.Chapter);
        int onPage = columns * rows, pages = Math.Max(1, (all.Count + onPage - 1) / onPage), page = Math.Clamp(at.Page, 0, pages - 1);
        Vector2 tile = new((size.X - left - (columns - 1) * Gap) / columns, (size.Y - BarHigh - (rows - 1) * Gap) / rows);
        foreach ((int place, JournalEntry entry) in all.Skip(page * onPage).Take(onPage).Index())
        {
            Vector2 lies = new(left + place % columns * (tile.X + Gap), place / columns * (tile.Y + Gap));
            if (finds.Of(entry) is not { } one)
            {
                AddChild(new NotFound(tile) { Position = lies });
                continue;
            }
            (string picture, bool isCut) = words.PictureOf(entry, one.Part);
            AddChild(new JournalTile(kit, picture, isCut, words.ShortName(one), entry.Rank, entry.What == at.Picked, one.IsNew, tile, () => picks(entry)) { Position = lies });
        }
        if (pages > 1) Bar(kit, page, pages, left, size, turns);
    }

    private void Bar(KitTools kit, int page, int pages, float left, Vector2 size, Action<int> turns)
    {
        const float Arrow = 50;
        float slider = Math.Min(420, size.X - left - 2 * Arrow - 24), from = left + (size.X - left - slider - 2 * Arrow - 24) / 2, top = size.Y - Arrow;
        SignButton back = new(kit, "arrow", Line.Of("journal/page-back"), () => turns(page - 1), Arrow) { Position = new(from, top), Size = new(Arrow, Arrow) };
        SignButton next = new(kit, "arrow", Line.Of("journal/page-next"), () => turns(page + 1), Arrow) { Position = new(from + Arrow + slider + 24, top), Size = new(Arrow, Arrow), IsMirrored = true };
        if (page == 0) back.WhyNot = [Line.Of("journal/first-page")];
        if (page == pages - 1) next.WhyNot = [Line.Of("journal/last-page")];
        AddChild(back);
        AddChild(next);
        AddChild(new LevelSlider(page + 1, now => { if (now - 1 != page) turns(now - 1); }, 1, pages) { Position = new(from + Arrow + 12, top + 4), CustomMinimumSize = Vector2.Zero, Size = new(slider, 42), Step = 1, TellsWhenLetGo = true });
    }

    /// <returns>How wide it is.</returns>
    private float Index(KitTools kit, IReadOnlyList<IndexLine> index, string? open, float high, Action<string?> looksThrough)
    {
        int columns = index.Count > MostInOne ? 2 : 1, inEach = (index.Count + columns - 1) / columns;
        float whole = columns == 1 ? IndexWide : TwoWide, wide = whole / columns, each = Math.Min(LineHigh, high / inEach);
        foreach ((int at, IndexLine line) in index.Index())
            AddChild(new IndexButton(kit, line, line.Key == open, new(wide - 6, each - 2), () => looksThrough(line.Key)) { Position = new(at / inEach * wide, at % inEach * each) });
        return whole;
    }
}

/// <summary>A line of the index: red where it is open.</summary>
internal sealed partial class IndexButton : Pressable
{
    private const float Numbers = 46, SignSide = 32;
    private readonly bool _isOpen, _isThere;

    public IndexButton(KitTools kit, IndexLine line, bool isOpen, Vector2 size, Action opens) : base(kit, opens)
    {
        Size = size;
        (_isOpen, _isThere) = (isOpen, line.Found > 0);
        if (!_isThere) (MouseFilter, FocusMode) = (MouseFilterEnum.Ignore, FocusModeEnum.None);
        Color ink = isOpen ? Colours.OnDark : _isThere ? Colours.Ink : Colours.Faint;
        float from = 6, sign = Math.Min(SignSide, size.Y - 2);
        if (line.Sign is { } cut)
        {
            AddChild(new Icon(kit, cut, null) { Position = new(from, (size.Y - sign) / 2), Size = new(sign, sign), IsGrey = !_isThere });
            from += sign + 7;
        }
        Words name = new(_isThere ? line.Name : "?", TextSize.Plain, Weight.Bold) { Ink = ink, GivesWay = true, Least = 13, Position = new(from, 0), Size = new(size.X - from - Numbers, size.Y) }, many = new(_isThere ? $"{line.Found}" : "", TextSize.Small, Weight.Bold) { Ink = ink, Align = HorizontalAlignment.Right, Position = new(size.X - Numbers, 0), Size = new(Numbers - 6, size.Y) };
        AddChild(name);
        AddChild(many);
    }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        if (_isOpen) DrawRect(box, Colours.Bad);
        else if (State == PressState.Under) DrawRect(box, Colours.Card);
        DrawFocus(box);
    }
}
