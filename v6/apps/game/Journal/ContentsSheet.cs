using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Journal;

/// <summary>A chapter's contents: its sections, each with how much of it is found.</summary>
internal sealed partial class ContentsSheet : Control
{
    private const float Gap = 11, Close = 5, Group = 36;

    /// <summary>In how many columns its sections stand.</summary>
    private static int ColumnsOf(JournalChapter chapter) => chapter switch
    {
        JournalChapter.Enemies => 6,
        JournalChapter.People => 9,
        _ => 3,
    };

    /// <param name="opens">A section, by its place.</param>
    public ContentsSheet(KitTools kit, JournalWords words, ChapterFinds finds, Vector2 size, Action<int> opens)
    {
        (Size, MouseFilter) = (size, MouseFilterEnum.Ignore);
        int columns = ColumnsOf(finds.Contents.Chapter), count = finds.Contents.Sections.Count, rows = (count + columns - 1) / columns;
        bool isPeople = finds.Contents.Chapter == JournalChapter.People;
        float gap = rows > 12 ? Close : Gap;
        // Of people the first half are mercs, the other half thralls, each under its word.
        float high = (size.Y - (rows - 1) * gap - (isPeople ? 2 * Group : 0)) / rows, wide = (size.X - (columns - 1) * Gap) / columns;
        foreach ((int at, JournalSection section) in finds.Contents.Sections.AsEnumerable().Index())
        {
            int row = at / columns;
            float top = row * (high + gap) + (!isPeople ? 0 : row < rows / 2 ? Group : 2 * Group);
            if (isPeople && at % (count / 2) == 0)
                AddChild(new Words(kit, Line.Of(at == 0 ? "journal/mercs" : "journal/thralls"), TextSize.Strong, Weight.Heavy) { Position = new(0, top - Group), Size = new(size.X, Group) });
            Seq<JournalEntry> all = finds.BySection.GetValueOrDefault(at, []);
            FoundOne[] found = [.. all.Select(finds.Of).OfType<FoundOne>()];
            Vector2 place = new(at % columns * (wide + Gap), top), tile = new(wide, high);
            AddChild(found.Length == 0 ? new NotFound(tile) { Position = place } : new SectionTile(kit, words, section, found, all.Count, tile, () => opens(at)) { Position = place });
        }
    }
}

/// <summary>One section: its sign, or the picture of what was found in it last; its name; how much is found.</summary>
internal sealed partial class SectionTile : Pressable
{
    private const float Edge = 5, Least = 30, Flat = 60, Much = 66;
    private readonly bool _isNew;

    public SectionTile(KitTools kit, JournalWords words, JournalSection section, FoundOne[] found, int all, Vector2 size, Action opens) : base(kit, opens)
    {
        (Size, _isNew) = (size, found.Any(one => one.IsNew));
        float below = Math.Clamp(size.Y * .42f, 2 * Least, 78), inside = size.X - 2 * Edge, high = size.Y - below - Edge;
        FoundOne last = found.MaxBy(one => one.At)!;
        (string picture, bool isCut) = section.Sign is { } sign ? (sign.StartsWith("types/", StringComparison.Ordinal) ? sign : "icons/" + sign, true) : words.PictureOf(last.Entry, last.Part);
        Line howMuch = Line.Of("journal/found-of", ("found", Amount.Of(found.Length)), ("all", Amount.Of(all)));
        if (size.Y < Flat)
        {
            // Many sections are a list: too low for a picture above its name.
            float side = size.Y - 2;
            AddChild(new PictureBox(kit, picture) { Position = new(Edge, 1), Size = new(side, side) });
            AddChild(new Words(kit, section.Name, TextSize.Plain, Weight.Heavy) { GivesWay = true, Position = new(Edge + side + 8, 0), Size = new(size.X - side - Much - 2 * Edge - 10, size.Y), Least = 14 });
            AddChild(new Words(kit, howMuch, TextSize.Small, Weight.Bold) { Position = new(size.X - Much - Edge, 0), Size = new(Much, size.Y), Ink = Colours.Faint, Align = HorizontalAlignment.Right });
            return;
        }
        AddChild(new PictureBox(kit, picture, fills: !isCut) { Position = new(Edge, Edge), Size = new(inside, high) });
        AddChild(new Words(kit, section.Name, size.X < 200 ? TextSize.Small : TextSize.Plain, Weight.Heavy) { GivesWay = true, Position = new(Edge, Edge + high), Size = new(inside, below - 26 - Edge / 2), Align = HorizontalAlignment.Center, Least = size.X < 200 ? 15 : null });
        AddChild(new Words(kit, howMuch, TextSize.Small, Weight.Bold) { GivesWay = true, Position = new(Edge, size.Y - 27), Size = new(inside, 24), Align = HorizontalAlignment.Center, Ink = Colours.Faint });
    }

    public override void _Draw()
    {
        Framed.Card(this, new(Vector2.Zero, Size), State == PressState.Under ? Colours.PickedCard : Colours.Card, Colours.Ink);
        if (_isNew) DrawCircle(new(Size.X - 4, 4), 8, Colours.Stamp, antialiased: true);
        DrawFocus(new(Vector2.Zero, Size));
    }
}
