using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Paper;

/// <summary>How large the week's news is printed: one sees it before one reads a word (point 4019).</summary>
internal enum StorySize
{
    /// <summary>One star, or one of two: half of the middle.</summary>
    Half,
    /// <summary>Two stars.</summary>
    Wide,
    /// <summary>Three stars: all of the middle.</summary>
    Whole,
    /// <summary>Four stars: its headline is pale on a band of ink.</summary>
    Black,
}

/// <summary>A story on the front: headline, stars, picture, text, what it brought, and somebody's word on it. The picture takes what room the rest leaves.</summary>
internal sealed partial class StoryView : Control
{
    private const float StarSize = 28, BesideTitle = .7f, Rule = 7, Gap = 12, QuestHigh = 58, QuestWide = 300, BandEdge = 14;
    private readonly FrontStory _story;
    private readonly StorySize _size;
    private readonly TextSize _letters;
    private readonly Words _title, _text;
    private readonly StoryPicture _picture;
    private readonly LinesAcross _did;
    private readonly RemarkBox? _says;
    private readonly InkButton? _quest;
    private Rect2 _band;
    private Vector2 _stars;
    private float _starSize, _rule;

    public StoryView(KitTools kit, FrontStory story, StoryWords words, SpokenLine? says, StorySize size, PaperDoes does)
    {
        (_story, _size, MouseFilter, TextureFilter) = (story, size, MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);
        _letters = size switch { StorySize.Half => TextSize.Heading, StorySize.Wide => TextSize.Title, _ => TextSize.Key };
        _title = new(words.Title, _letters, Weight.Heavy) { Wraps = true, Align = HorizontalAlignment.Center, Ink = size == StorySize.Black ? Colours.OnDark : Colours.Ink };
        _text = new(words.Text, size == StorySize.Half ? TextSize.Plain : TextSize.Strong) { Wraps = true, Align = HorizontalAlignment.Center };
        _picture = new(kit, story.Picture, story.Cast, story.IsBreaking);
        _did = new(kit, story.Did.Select(deed => PaperLine.Of(kit, deed)));
        foreach (Control part in new Control[] { _title, _picture, _text, _did }) AddChild(part);
        if (story.Says is { } by && says is not null) AddChild(_says = new(kit, by.Look, says, size == StorySize.Half ? 84 : 96));
        if (story.Quest is { } quest) AddChild(_quest = new(kit, Line.Of("paper/quest"), () => does.ToQuest(quest), TextSize.Strong));
        Resized += Place;
    }

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    public override void _Draw()
    {
        if (_size == StorySize.Black) DrawTextureRect(Printed.Of("ink"), _band, false);
        Stars.Draw(this, _stars, _starSize, _story.Star);
        PrintedRule.Double(this, 0, Size.X, _rule);
    }

    private void Place()
    {
        float wide = Size.X, band = _size == StorySize.Black ? BandEdge : 0, room = wide - 2 * band, letters = Words.WidthOf(_title.Text, _letters, Weight.Heavy), beside = (int)_letters * BesideTitle, top;
        float stars = Stars.Wide(_story.Star, beside) + Gap;
        // A title of one line has its stars beside it, as in the pictures; a longer one below.
        bool isOneLine = letters + stars <= room;
        float title = _title.HighAt(isOneLine ? letters + 2 : room), from = isOneLine ? (wide - letters - stars) / 2 : band;
        (_title.Position, _title.Size) = (new(from, band), new(isOneLine ? letters + 2 : room, title));
        _band = new(0, 0, wide, title + 2 * band);
        top = _band.Size.Y;
        _starSize = isOneLine ? beside : StarSize;
        _stars = isOneLine ? new(from + letters + Gap, band + (title - beside) / 2) : new((wide - Stars.Wide(_story.Star, StarSize)) / 2, top + 4);
        _rule = isOneLine ? top + 6 : _stars.Y + StarSize + 6;
        float end = Size.Y;
        if (_says is not null) Above(_says, _says.HighAt(wide), 0, wide);
        if (_quest is not null) Above(_quest, QuestHigh, (wide - QuestWide) / 2, QuestWide);
        if (_story.Did.Count > 0) Above(_did, _did.HighAt(wide), 0, wide);
        Above(_text, _text.HighAt(wide), 0, wide);
        float below = _rule + Rule + 6, under = _story.Cast.Count > 0 ? StoryPicture.Under : 0;
        (_picture.Position, _picture.Size) = (new(3, below), new(wide - 6, Math.Max(0, end - below - under)));
        QueueRedraw();

        void Above(Control part, float high, float left, float partWide)
        {
            end -= high;
            (part.Position, part.Size) = (new(left, end), new(partWide, high));
            end -= Gap;
        }
    }
}
