using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Paper.Retired;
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
    private const float NewsEnds = .18f, MiddleEnds = .78f;
    /// <summary>A story of few stars is never wider, and the engravings have the rest: one sees how large the news is (point 4019).</summary>
    private const float HalfStory = .62f, WideStory = .74f;
    private const float Edge = 18, Gap = 38, Top = Masthead.High + 14, LeastStory = 620;
    /// <summary>From so many small news on they stand in two columns if nothing else is told (D-1103 point 4773).</summary>
    private const int TwoColumnsFrom = 3;
    private readonly List<float> _rules = [];
    private readonly KitTools _kit;
    private readonly NewspaperView _paper;
    private readonly PaperTexts _texts;
    private readonly PaperDoes _does;

    public PaperSheet(KitTools kit, NewspaperView paper, PaperTexts texts, string company, bool isNow, PaperDoes does, Vector2 size)
    {
        (_kit, _paper, _texts, _does) = (kit, paper, texts, does);
        (Size, MouseFilter) = (size, MouseFilterEnum.Ignore);
        float news = MathF.Round(size.X * NewsEnds), right = MathF.Round(size.X * MiddleEnds), high = size.Y - Top - Edge, column = news - Edge - Gap / 2;
        FrontStory[] events = [.. paper.Front.Where(story => texts.Front.ContainsKey(story.Story.Id))];
        // Who retired or is back takes the place of the week's event; only what could not wait stands beside them.
        OnFront[] front = [.. paper.Retirement.Select(story => new OnFront(story.Star, size => RetirementParts.Of(kit, story, texts, size, does))), .. events.Select(story => new OnFront(story.Star, size => StoryParts.Of(kit, story, texts.Front[story.Story.Id], Said(story), size, does)))];
        // A year's first is about the year before: nothing takes all of its page.
        bool isWholePage = paper.Retirement.Count == 0 && events is [{ Star.Whole: 5 }] && paper.Edition is null;
        bool isInTwo = front.Length == 0 && paper.Edition is null && texts.News.Count(words => words is not null) >= TwoColumnsFrom;
        if (isInTwo) news += column + Gap;
        Rect2 middle = new(news + Gap / 2, Top, right - news - Gap, high);
        if (isWholePage)
        {
            // Its picture is whole there, and the right column has what that leaves.
            right = Math.Min(right, MathF.Round((size.Y - Masthead.High) * StoryPicture.Shape));
            AddChild(new WholePageStory(kit, events[0], texts.Front[events[0].Story.Id], Said(events[0]), news, does) { Position = new(0, Masthead.High), Size = new(right, size.Y - Masthead.High) });
            AddChild(new ColorRect { Color = Colours.Paper with { A = .84f }, Position = new(0, Masthead.High), Size = new(news, size.Y - Masthead.High), MouseFilter = MouseFilterEnum.Ignore });
        }
        else if (paper.Edition is { } year) OfTheYear(year, front, middle);
        else right = Middle(front, middle) + Gap / 2;
        AddChild(new NewsColumns(kit, paper, texts, does, new(column, high), isInTwo ? Gap : null) { Position = new(Edge, Top) });
        AddChild(new RightColumn(kit, paper, isNow, does, new(size.X - right - Gap / 2 - Edge, high)) { Position = new(right + Gap / 2, Top) });
        AddChild(new Masthead(kit, paper, company, size.X));
        _rules.Add(right);
        if (!isWholePage) _rules.Add(news);
        if (isInTwo) _rules.Add(Edge + column + Gap / 2);
    }

    public override void _Draw()
    {
        DrawRect(new(Vector2.Zero, Size), Colours.Paper);
        foreach (float rule in _rules) DrawLine(new(rule, Top - 4), new(rule, Size.Y - Edge), Colours.Ink, 2);
    }

    private void OfTheYear(EditionView year, OnFront[] front, Rect2 room)
    {
        if (front.Length == 0)
        {
            AddChild(new EditionMiddle(_kit, year, _texts, _does, room.Size) { Position = room.Position });
            return;
        }
        Middle(front, room with { Size = new(room.Size.X, room.Size.Y - EditionBand.High - Gap / 2) });
        AddChild(new EditionBand(_kit, year, _does, room.Size.X) { Position = new(room.Position.X, room.End.Y - EditionBand.High) });
    }

    /// <returns>Where it ends: a story whose picture would otherwise not fill its width gives the rest to the right column.</returns>
    private float Middle(OnFront[] front, Rect2 room)
    {
        switch (front)
        {
            case []:
                if (_paper.Middle is [var only, ..]) Engraved(only, room);
                break;
            case [{ Star.Whole: 1 } one]: Beside(one, StorySize.Half, room.Size.X * HalfStory, room); break;
            case [{ Star.Whole: 2 } one]: Beside(one, StorySize.Wide, room.Size.X * WideStory, room); break;
            case [var one]: return room.Position.X + Tell(one, one.Star.Whole >= 4 ? StorySize.Black : StorySize.Whole, room, LeastStory);
            // Two share it. Three are as rare as can be: one left, one is back, and something could not wait.
            default:
                float each = (room.Size.X - Gap * (front.Length - 1)) / front.Length;
                for (int i = 0; i < front.Length; i++)
                {
                    float left = room.Position.X + i * (each + Gap);
                    Tell(front[i], StorySize.Half, new(left, room.Position.Y, each, room.Size.Y), each);
                    if (i > 0) _rules.Add(left - Gap / 2);
                }
                break;
        }
        return room.End.X;
    }

    /// <summary>A small story, and engravings that share the height beside it.</summary>
    /// <param name="most">So wide the story is at most.</param>
    private void Beside(OnFront story, StorySize as_, float most, Rect2 room)
    {
        float wide = Tell(story, as_, room with { Size = new(MathF.Round(most), room.Size.Y) }, (room.Size.X - Gap) / 2);
        _rules.Add(room.Position.X + wide + Gap / 2);
        float left = room.Position.X + wide + Gap, each = (room.Size.Y - Edge * (_paper.Middle.Count - 1)) / Math.Max(1, _paper.Middle.Count);
        for (int i = 0; i < _paper.Middle.Count; i++) Engraved(_paper.Middle[i], new(left, room.Position.Y + i * (each + Edge), room.End.X - left, each));
    }

    /// <param name="least">So wide it is at least, whatever its picture leaves empty.</param>
    /// <returns>How wide it is.</returns>
    private float Tell(OnFront story, StorySize as_, Rect2 at, float least)
    {
        StoryView view = new(_kit, story.As(as_), as_) { Position = at.Position };
        view.Size = new(view.BestWidth(at.Size.Y, least, at.Size.X), at.Size.Y);
        AddChild(view);
        return view.Size.X;
    }

    private void Engraved(EngravedView engraved, Rect2 at) => AddChild(new EngravingBox(_kit, engraved) { Position = at.Position, Size = at.Size });

    private SpokenLine? Said(FrontStory story) => story.Says is { } says ? _texts.Said.GetValueOrDefault(says.Remark) : null;

    /// <summary>Something in the middle, which can be made as large as its stars ask for.</summary>
    private sealed record OnFront(Star Star, Func<StorySize, StoryParts> As);
}
