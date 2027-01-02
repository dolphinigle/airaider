using Godot;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Journal;

/// <summary>A chapter whose things all lie on one page: goods by their tiers, traits by their groups, all buildings, all items with their stars.</summary>
internal sealed partial class SmallThings : Control
{
    private const float Gap = 8, Title = 32;
    private const int BuildingColumns = 7, ItemColumns = 9;

    /// <param name="picks">A thing, and which of its parts; none: the first that is found.</param>
    public SmallThings(KitTools kit, JournalWords words, ChapterFinds finds, JournalAt at, Vector2 size, Action<JournalEntry, string?> picks)
    {
        (Size, MouseFilter) = (size, MouseFilterEnum.Ignore);
        switch (finds.Contents.Chapter)
        {
            case JournalChapter.Buildings: Buildings(kit, words, finds, at, picks); break;
            case JournalChapter.Items: Items(kit, words, finds, at, picks); break;
            default: Rows(kit, words, finds, at, picks); break;
        }
    }

    /// <summary>Each section under its name, as many in a row as fit; all tiles as large as the page lets them be.</summary>
    private void Rows(KitTools kit, JournalWords words, ChapterFinds finds, JournalAt at, Action<JournalEntry, string?> picks)
    {
        float side = 96;
        while (side > 40 && Needs(side) > Size.Y) side -= 2;
        float top = 0;
        foreach ((int place, JournalSection section) in finds.Contents.Sections.AsEnumerable().Index())
        {
            if (finds.BySection.GetValueOrDefault(place) is not { } all) continue;
            AddChild(new Words(kit, section.Name, TextSize.Plain, Weight.Heavy) { Position = new(0, top), Size = new(Size.X, Title) });
            top += Title;
            int columns = Across(side);
            foreach ((int i, JournalEntry entry) in all.AsEnumerable().Index())
                Tile(kit, words, finds, entry, null, at, new(new(i % columns * (side + Gap), top + i / columns * (side + Gap)), new(side, side)), picks);
            top += (all.Count + columns - 1) / columns * (side + Gap) + Gap;
        }

        int Across(float wide) => (int)((Size.X + Gap) / (wide + Gap));
        float Needs(float wide) => finds.BySection.Values.Sum(all => Title + Gap + (all.Count + Across(wide) - 1) / Across(wide) * (wide + Gap));
    }

    private void Buildings(KitTools kit, JournalWords words, ChapterFinds finds, JournalAt at, Action<JournalEntry, string?> picks)
    {
        const float Pips = 16;
        int rows = (finds.Contents.Entries.Count + BuildingColumns - 1) / BuildingColumns;
        Vector2 each = new((Size.X - (BuildingColumns - 1) * Gap) / BuildingColumns, (Size.Y - (rows - 1) * Gap) / rows);
        foreach ((int i, JournalEntry entry) in finds.Contents.Entries.AsEnumerable().Index())
        {
            Vector2 place = new(i % BuildingColumns * (each.X + Gap), i / BuildingColumns * (each.Y + Gap));
            Tile(kit, words, finds, entry, null, at, new(place, each with { Y = each.Y - Pips }), picks);
            if (finds.Of(entry) is { } one) AddChild(new TierPips(entry, one) { Position = place + new Vector2(0, each.Y - Pips + 3), Size = new(each.X, Pips - 5) });
        }
    }

    private void Items(KitTools kit, JournalWords words, ChapterFinds finds, JournalAt at, Action<JournalEntry, string?> picks)
    {
        const float Names = 250;
        float high = Size.Y / finds.Contents.Entries.Count, side = Math.Min(high - 4, (Size.X - Names) / ItemColumns - 5);
        foreach ((int row, JournalEntry entry) in finds.Contents.Entries.AsEnumerable().Index())
        {
            FoundOne? one = finds.Of(entry);
            AddChild(new Words(one is null ? "?" : words.NameOfKind(entry), TextSize.Plain, Weight.Bold) { GivesWay = true, Position = new(0, row * high), Size = new(Names - 8, high), Ink = one is null ? Colours.Faint : Colours.Ink, Least = 18 });
            foreach ((int column, string part) in entry.Parts.AsEnumerable().Index())
                Tile(kit, words, finds, entry, part, at, new(new(Names + column * (side + 5), row * high), new(side, side)), picks);
        }
    }

    private void Tile(KitTools kit, JournalWords words, ChapterFinds finds, JournalEntry entry, string? part, JournalAt at, Rect2 place, Action<JournalEntry, string?> picks)
    {
        if (finds.Of(entry) is not { } one || part is not null && !one.Parts.Contains(part))
        {
            AddChild(new NotFound(place.Size) { Position = place.Position });
            return;
        }
        (string picture, bool isCut) = entry.Chapter == JournalChapter.Buildings ? ("icons/" + entry.Sign, true) : words.PictureOf(entry, part ?? one.Part);
        bool isPicked = entry.What == at.Picked && (part is null || part == (at.Part ?? one.Part));
        AddChild(new JournalTile(kit, picture, isCut, null, Rank.Normal, isPicked, one.IsNew, place.Size, () => picks(entry, part)) { Position = place.Position, Tip = new(new Line("kit/name", [new("name", new Word(words.Of(one, part ?? one.Part).Name))])) });
    }
}

/// <summary>Which tiers of a building are found.</summary>
internal sealed partial class TierPips : Control
{
    private readonly JournalEntry _entry;
    private readonly FoundOne _one;

    public TierPips(JournalEntry entry, FoundOne one) => (_entry, _one, MouseFilter) = (entry, one, MouseFilterEnum.Ignore);

    public override void _Draw()
    {
        float each = Math.Min(18, Size.X / _entry.Parts.Count), from = (Size.X - each * _entry.Parts.Count) / 2;
        foreach ((int at, string part) in _entry.Parts.AsEnumerable().Index())
        {
            Rect2 box = new(from + at * each + 1, 0, each - 3, Size.Y);
            DrawRect(box, _one.Parts.Contains(part) ? Colours.Picked : Colours.Sunk);
            DrawRect(box, Colours.Ink, false, 1.5f);
        }
    }
}
