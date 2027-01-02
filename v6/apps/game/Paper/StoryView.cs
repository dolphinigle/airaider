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

/// <summary>What stands on the front for one story.</summary>
/// <param name="Under">So much its picture needs below its frame.</param>
internal sealed record StoryParts(Star Star, string Title, string Text, Control Picture, float Under)
{
    public IEnumerable<PaperLine> Did { get; init; } = [];
    /// <summary>Under it all: what can be pressed, and what somebody says of it.</summary>
    public IReadOnlyList<StoryFoot> Foot { get; init; } = [];
    /// <summary>Otherwise one lies under the other.</summary>
    public bool IsFootSideBySide { get; init; }

    public static StoryParts Of(KitTools kit, FrontStory story, StoryWords words, SpokenLine? says, StorySize size, PaperDoes does)
    {
        List<StoryFoot> foot = [];
        if (story.Quest is { } quest) foot.Add(new(new InkButton(kit, Line.Of("paper/quest"), () => does.ToQuest(quest), TextSize.Strong), _ => StoryFoot.QuestHigh) { Wide = StoryFoot.QuestWide });
        if (StoryFoot.Of(kit, story.Says, says, size) is { } said) foot.Add(said);
        return new(story.Star, words.Title, words.Text, new StoryPicture(kit, story.Picture, story.Cast, story.IsBreaking), story.Cast.Count > 0 ? StoryPicture.Under : 0)
        {
            Did = story.Did.Select(deed => PaperLine.Of(kit, deed)),
            Foot = foot,
        };
    }
}

/// <param name="HighAt">How high it is in a place so wide.</param>
internal sealed record StoryFoot(Control Part, Func<float, float> HighAt)
{
    public const float QuestHigh = 58, QuestWide = 300;
    private const float Face = 96, SmallFace = 84;

    /// <summary>It is no wider, and stands in the middle. None: as wide as there is room.</summary>
    public float? Wide { get; init; }

    /// <summary>None: nobody says anything.</summary>
    public static StoryFoot? Of(KitTools kit, RemarkView? by, SpokenLine? says, StorySize size)
    {
        if (by is null || says is null) return null;
        RemarkBox box = new(kit, by, says, size == StorySize.Half ? SmallFace : Face);
        return new(box, box.HighAt);
    }
}

/// <summary>A story on the front: headline, stars, picture, text, what it brought, and what is under it. The picture takes what room the rest leaves.</summary>
internal sealed partial class StoryView : Control
{
    private const float StarSize = 28, BesideTitle = .7f, Rule = 7, Gap = 12, BandEdge = 14, Between = 30;
    private readonly StoryParts _story;
    private readonly StorySize _size;
    private readonly TextSize _letters;
    private readonly Words _title, _text;
    private readonly LinesAcross _did;
    private readonly bool _hasDid;
    private Rect2 _band;
    private Vector2 _stars;
    private float _starSize, _rule;

    public StoryView(KitTools kit, StoryParts story, StorySize size)
    {
        (_story, _size, MouseFilter, TextureFilter) = (story, size, MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);
        _letters = size switch { StorySize.Half => TextSize.Heading, StorySize.Wide => TextSize.Title, _ => TextSize.Key };
        _title = new(story.Title, _letters, Weight.Heavy) { Wraps = true, Align = HorizontalAlignment.Center, Ink = size == StorySize.Black ? Colours.OnDark : Colours.Ink };
        _text = new(story.Text, size == StorySize.Half ? TextSize.Plain : TextSize.Strong) { Wraps = true, Align = HorizontalAlignment.Center };
        PaperLine[] did = [.. story.Did];
        (_did, _hasDid) = (new(kit, did), did.Length > 0);
        foreach (Control part in new Control[] { _title, story.Picture, _text, _did }.Concat(story.Foot.Select(foot => foot.Part))) AddChild(part);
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
        if (_story is { IsFootSideBySide: true, Foot.Count: > 1 }) SideBySide();
        else foreach (StoryFoot foot in _story.Foot.Reverse()) Above(foot.Part, foot.HighAt(WideOf(foot, wide)), (wide - WideOf(foot, wide)) / 2, WideOf(foot, wide));
        if (_hasDid) Above(_did, _did.HighAt(wide), 0, wide);
        Above(_text, _text.HighAt(wide), 0, wide);
        float below = _rule + Rule + 6;
        (_story.Picture.Position, _story.Picture.Size) = (new(3, below), new(wide - 6, Math.Max(0, end - below - _story.Under)));
        QueueRedraw();

        // They share the width and the height of the highest, each in the middle of its place.
        void SideBySide()
        {
            float each = (wide - Between * (_story.Foot.Count - 1)) / _story.Foot.Count, high = _story.Foot.Max(foot => foot.HighAt(WideOf(foot, each)));
            foreach ((int at, StoryFoot foot) in _story.Foot.Index())
            {
                float own = WideOf(foot, each), ownHigh = foot.HighAt(own);
                (foot.Part.Position, foot.Part.Size) = (new(at * (each + Between) + (each - own) / 2, end - high + (high - ownHigh) / 2), new(own, ownHigh));
            }
            end -= high + Gap;
        }

        static float WideOf(StoryFoot foot, float room) => Math.Min(room, foot.Wide ?? room);

        void Above(Control part, float high, float left, float partWide)
        {
            end -= high;
            (part.Position, part.Size) = (new(left, end), new(partWide, high));
            end -= Gap;
        }
    }
}
