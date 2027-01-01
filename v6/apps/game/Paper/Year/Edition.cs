using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Paper.Year;

/// <summary>The middle of a year's first paper (picture screens/paper-5-special-edition): the year before at its greatest, and the way to all of it.</summary>
internal sealed partial class EditionMiddle : Control
{
    // Measured in the accepted picture, in shares of the middle.
    private const float GreatestWide = .68f, GreatestHigh = .61f, SaysWide = .64f;
    private const float Title = 74, Foot = 108, Gap = 14, Rule = 12, Face = 96;
    private const int InARow = 2;

    public EditionMiddle(KitTools kit, EditionView edition, PaperTexts texts, PaperDoes does, Vector2 size)
    {
        (Size, MouseFilter) = (size, MouseFilterEnum.Ignore);
        AddChild(new Words(kit.Book.Say(ToldWords.TitleOf(edition.Year)).ToUpperInvariant(), TextSize.Key, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Size = new(size.X, Title) });
        float top = Title + Rule, room = size.Y - top - Foot - 2 * Gap, left = MathF.Round(size.X * GreatestWide), high = MathF.Round(room * GreatestHigh);
        if (edition.Greatest is { } greatest && texts.Told.GetValueOrDefault(greatest.Story) is { } words)
            AddChild(new TitledPicture(kit, greatest.Story, words, greatest.Season, TextSize.Title) { Position = new(3, top), Size = new(left - 6, high) });
        People(new(left + Gap, top, size.X - left - Gap, high));
        Seasons(new(0, top + high + Gap, size.X, room - high));

        float foot = size.Y - Foot;
        SpokenLine? line = edition.Says is { } by ? texts.Said.GetValueOrDefault(by.Remark) : null;
        if (edition.Says is { } speaker && line is not null) AddChild(new RemarkBox(kit, speaker.Look, line, Face) { Position = new(0, foot), Size = new(size.X * SaysWide, Foot) });
        float more = size.X * (1 - SaysWide) - Gap;
        AddChild(new InkButton(kit, Line.Of("paper/read-more"), () => does.ToYear(edition.Year)) { Position = new(line is null ? (size.X - more) / 2 : size.X - more, foot + 8), Size = new(more, Foot - 16) });

        void People(Rect2 at)
        {
            if (edition.People.Count == 0) return;
            AddChild(new Heading(kit, Line.Of("paper/people-of-the-year"), at.Size.X, TextSize.Strong) { Position = at.Position });
            float from = at.Position.Y + Heading.High, each = (at.End.Y - from - Gap) / InARow, wide = (at.Size.X - Gap) / InARow;
            foreach ((int i, AwardView award) in edition.People.Index())
                AddChild(new AwardOnFront(kit, award) { Position = new(at.Position.X + i % InARow * (wide + Gap), from + i / InARow * (each + Gap)), Size = new(wide, each) });
        }

        void Seasons(Rect2 at)
        {
            float wide = (at.Size.X - Gap * (edition.Seasons.Count - 1)) / Math.Max(1, edition.Seasons.Count);
            foreach ((int i, BestOfSeason best) in edition.Seasons.Index())
                if (texts.Told.GetValueOrDefault(best.Story) is { } says)
                    AddChild(new TitledPicture(kit, best.Story, says, best.Season, TextSize.Plain) { Position = at.Position + new Vector2(i * (wide + Gap) + 3, 0), Size = new(wide - 6, at.Size.Y) });
        }
    }

    public override void _Draw() => PrintedRule.Double(this, 0, Size.X, Title);
}

/// <summary>The year before as a band, under what could not wait or under somebody's retirement (picture screens/paper-7-special-edition-must-event).</summary>
internal sealed partial class EditionBand : Control
{
    public const float High = 196;
    private const float TitleWide = .3f, Top = 18, More = 64, Gap = 14;
    private readonly float _divider;

    public EditionBand(KitTools kit, EditionView edition, PaperDoes does, float wide)
    {
        (Size, MouseFilter) = (new(wide, High), MouseFilterEnum.Ignore);
        float left = edition.People.Count == 0 ? wide : MathF.Round(wide * TitleWide), each = (wide - left - Gap) / Math.Max(1, edition.People.Count);
        _divider = edition.People.Count == 0 ? 0 : left;
        AddChild(new Words(kit.Book.Say(ToldWords.TitleOf(edition.Year)).ToUpperInvariant(), TextSize.Heading, Weight.Heavy) { Wraps = true, Align = HorizontalAlignment.Center, Position = new(0, Top), Size = new(left - Gap, High - Top - More - Gap) });
        AddChild(new InkButton(kit, Line.Of("paper/read-more"), () => does.ToYear(edition.Year), TextSize.Strong) { Position = new(0, High - More), Size = new(left - Gap, More) });
        foreach ((int i, AwardView award) in edition.People.Index()) AddChild(new AwardOnFront(kit, award) { Position = new(left + Gap + i * each, Top), Size = new(each, High - Top) });
    }

    public override void _Draw()
    {
        PrintedRule.Double(this, 0, Size.X, 0);
        if (_divider > 0) DrawLine(new(_divider, Top), new(_divider, Size.Y), Colours.Ink, 2);
    }
}
