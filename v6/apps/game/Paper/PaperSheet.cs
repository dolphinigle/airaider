using Godot;
using Misfits.Content;
using Misfits.Game.Kit;
using Misfits.Game.Paper.Year;
using Misfits.Views;

namespace Misfits.Game.Paper;

/// <summary>
/// A newspaper, laid out once for the size of the page. Its frame is the same every week; what changes is the middle, by the stars of the week's event
/// (point 4019), and with five its picture is the whole page left of the right column.
/// </summary>
internal sealed partial class PaperSheet : Control
{
    // Measured in the accepted pictures, in shares of the width.
    private const float NewsEnds = .18f, MiddleEnds = .78f, WideStory = .6f;
    private const float Edge = 18, Gap = 38, Top = Masthead.High + 14;
    private readonly List<float> _rules = [];
    private readonly KitTools _kit;
    private readonly NewspaperView _paper;
    private readonly PaperTexts _texts;
    private readonly PaperDoes _does;

    public PaperSheet(KitTools kit, NewspaperView paper, PaperTexts texts, string company, bool isNow, PaperDoes does, Vector2 size)
    {
        (_kit, _paper, _texts, _does) = (kit, paper, texts, does);
        (Size, MouseFilter) = (size, MouseFilterEnum.Ignore);
        float news = MathF.Round(size.X * NewsEnds), right = MathF.Round(size.X * MiddleEnds), high = size.Y - Top - Edge;
        Rect2 middle = new(news + Gap / 2, Top, right - news - Gap, high);
        FrontStory[] front = [.. paper.Front.Where(story => texts.Front.ContainsKey(story.Story.Id))];
        // A year's first is about the year before: nothing takes all of its page.
        bool isWholePage = front is [{ Star.Whole: 5 }] && paper.Edition is null;
        if (isWholePage)
        {
            AddChild(new WholePageStory(kit, front[0], texts.Front[front[0].Story.Id], Said(front[0]), news, does) { Position = new(0, Masthead.High), Size = new(right, size.Y - Masthead.High) });
            AddChild(new ColorRect { Color = Colours.Paper with { A = .84f }, Position = new(0, Masthead.High), Size = new(news, size.Y - Masthead.High), MouseFilter = MouseFilterEnum.Ignore });
        }
        else if (paper.Edition is { } year) OfTheYear(year, front, middle);
        else Middle(front, middle);
        AddChild(new NewsColumn(kit, paper, texts, does, new(news - Edge - Gap / 2, high)) { Position = new(Edge, Top) });
        AddChild(new RightColumn(kit, paper, isNow, does, new(size.X - right - Gap / 2 - Edge, high)) { Position = new(right + Gap / 2, Top) });
        AddChild(new Masthead(kit, paper, company, size.X));
        _rules.Add(right);
        if (!isWholePage) _rules.Add(news);
    }

    public override void _Draw()
    {
        DrawRect(new(Vector2.Zero, Size), Colours.Paper);
        foreach (float rule in _rules) DrawLine(new(rule, Top - 4), new(rule, Size.Y - Edge), Colours.Ink, 2);
    }

    private void OfTheYear(EditionView year, FrontStory[] front, Rect2 room)
    {
        if (front.Length == 0)
        {
            AddChild(new EditionMiddle(_kit, year, _texts, _does, room.Size) { Position = room.Position });
            return;
        }
        Middle(front, room with { Size = new(room.Size.X, room.Size.Y - EditionBand.High - Gap / 2) });
        AddChild(new EditionBand(_kit, year, _does, room.Size.X) { Position = new(room.Position.X, room.End.Y - EditionBand.High) });
    }

    private void Middle(FrontStory[] front, Rect2 room)
    {
        float half = (room.Size.X - Gap) / 2;
        switch (front)
        {
            case []:
                if (_paper.Middle is [var only, ..]) Engraved(only, room);
                break;
            case [var one, var two, ..]:
                Tell(one, StorySize.Half, room with { Size = new(half, room.Size.Y) });
                Tell(two, StorySize.Half, new(room.End.X - half, room.Position.Y, half, room.Size.Y));
                _rules.Add(room.Position.X + half + Gap / 2);
                break;
            case [{ Star.Whole: 1 } one]: Beside(one, StorySize.Half, half, room); break;
            case [{ Star.Whole: 2 } one]: Beside(one, StorySize.Wide, MathF.Round(room.Size.X * WideStory), room); break;
            case [var one]: Tell(one, one.Star.Whole >= 4 ? StorySize.Black : StorySize.Whole, room); break;
        }
    }

    /// <summary>A small story, and engravings that share the height beside it.</summary>
    private void Beside(FrontStory story, StorySize as_, float wide, Rect2 room)
    {
        Tell(story, as_, room with { Size = new(wide, room.Size.Y) });
        _rules.Add(room.Position.X + wide + Gap / 2);
        float left = room.Position.X + wide + Gap, each = (room.Size.Y - Edge * (_paper.Middle.Count - 1)) / Math.Max(1, _paper.Middle.Count);
        for (int i = 0; i < _paper.Middle.Count; i++) Engraved(_paper.Middle[i], new(left, room.Position.Y + i * (each + Edge), room.End.X - left, each));
    }

    private void Tell(FrontStory story, StorySize as_, Rect2 at) => AddChild(new StoryView(_kit, story, _texts.Front[story.Story.Id], Said(story), as_, _does) { Position = at.Position, Size = at.Size });

    private void Engraved(EngravedView engraved, Rect2 at) => AddChild(new EngravingBox(_kit, engraved) { Position = at.Position, Size = at.Size });

    private SpokenLine? Said(FrontStory story) => story.Says is { } says ? _texts.Said.GetValueOrDefault(says.Remark) : null;
}
