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
    /// <summary>Its picture's width by its height.</summary>
    public float Shape { get; init; } = StoryPicture.Shape;
    /// <summary>A press on the story opens it large. None: there is nothing more to see.</summary>
    public Action? Opens { get; init; }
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
            Opens = () => does.OpensStory(story),
            Foot = foot,
            IsFootSideBySide = size is StorySize.Whole or StorySize.Black,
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

/// <summary>A story on the front: headline, stars, picture, text, what it brought, and what is under it. The picture is seen whole; how wide that lets the story be, it says itself.</summary>
internal sealed partial class StoryView : Control
{
    private const float StarSize = 28, BesideTitle = .7f, Rule = 7, Gap = 12, BandEdge = 14, Between = 30, Frame = 3, Wider = 12, AsGoodAs = .97f;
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
        if (story.Opens is { } opens) this.Opens(kit, opens, onLeft: true);
        Resized += Place;
    }

    /// <summary>So wide that its picture, seen whole, is about as large as it can be there, and no wider: narrow, its words take the height, and wide, nothing fills the sides.</summary>
    public float BestWidth(float high, float least, float most)
    {
        List<(float Wide, float Picture)> ways = [];
        for (float wide = least; wide < most; wide += Wider) ways.Add((wide, PictureIn(wide)));
        ways.Add((most, PictureIn(most)));
        float largest = ways.Max(way => way.Picture) * AsGoodAs;
        return ways.First(way => way.Picture >= largest).Wide;

        float PictureIn(float wide) => Math.Min(wide, Lay(new(wide, high), moves: false) * _story.Shape);
    }

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    public override void _Draw()
    {
        if (_size == StorySize.Black) DrawTextureRect(Printed.Of("ink"), _band, false);
        Stars.Draw(this, _stars, _starSize, _story.Star);
        PrintedRule.Double(this, 0, Size.X, _rule);
    }

    private float PictureHigh(float wide) => (wide - 2 * Frame) / _story.Shape;

    private void Place()
    {
        Lay(Size, moves: true);
        QueueRedraw();
    }

    /// <param name="moves">Otherwise it is only reckoned.</param>
    /// <returns>So high the picture could be.</returns>
    private float Lay(Vector2 size, bool moves)
    {
        float wide = size.X, band = _size == StorySize.Black ? BandEdge : 0, room = wide - 2 * band, letters = Words.WidthOf(_title.Text, _letters, Weight.Heavy), beside = (int)_letters * BesideTitle;
        float stars = Stars.Wide(_story.Star, beside) + Gap;
        // A title of one line has its stars beside it, as in the pictures; a longer one below.
        bool isOneLine = letters + stars <= room;
        float titleWide = isOneLine ? letters + 2 : room, title = _title.HighAt(titleWide), top = title + 2 * band, rule = top + 6 + (isOneLine ? 0 : 4 + StarSize);
        bool isSideBySide = _story is { IsFootSideBySide: true, Foot.Count: > 1 };
        float each = isSideBySide ? (wide - Between * (_story.Foot.Count - 1)) / _story.Foot.Count : wide;
        // From the foot up, with how high each of them is.
        List<(Action<float, float> Puts, float High)> under = [];
        if (isSideBySide) under.Add((SideBySide, _story.Foot.Max(foot => foot.HighAt(WideOf(foot)))));
        else under.AddRange(_story.Foot.Reverse().Select(foot => (Puts(foot.Part, WideOf(foot)), foot.HighAt(WideOf(foot)))));
        if (_hasDid) under.Add((Puts(_did, wide), _did.HighAt(wide)));
        under.Add((Puts(_text, wide), _text.HighAt(wide)));
        float below = rule + Rule + 6, free = Math.Max(0, size.Y - below - _story.Under - under.Sum(part => part.High + Gap)), high = Math.Min(free, PictureHigh(wide));
        if (!moves) return free;

        // What the picture can't use goes between the parts.
        float apart = Gap + (free - high) / (under.Count + 1), end = size.Y;
        (_title.Position, _title.Size) = (new(isOneLine ? (wide - letters - stars) / 2 : band, band), new(titleWide, title));
        _band = new(0, 0, wide, top);
        (_starSize, _rule) = (isOneLine ? beside : StarSize, rule);
        _stars = isOneLine ? new(_title.Position.X + letters + Gap, band + (title - beside) / 2) : new((wide - Stars.Wide(_story.Star, StarSize)) / 2, top + 4);
        foreach ((Action<float, float> puts, float partHigh) in under)
        {
            end -= partHigh;
            puts(end, partHigh);
            end -= apart;
        }
        float pictureWide = Math.Min(wide - 2 * Frame, high * _story.Shape);
        (_story.Picture.Position, _story.Picture.Size) = (new((wide - pictureWide) / 2, below + apart - Gap), new(pictureWide, high));
        return free;

        float WideOf(StoryFoot foot) => Math.Min(each, foot.Wide ?? each);

        Action<float, float> Puts(Control part, float partWide) => (at, partHigh) => (part.Position, part.Size) = (new((wide - partWide) / 2, at), new(partWide, partHigh));

        // They share the width and the height of the highest, each in the middle of its place.
        void SideBySide(float at, float highest)
        {
            foreach ((int number, StoryFoot foot) in _story.Foot.Index())
            {
                float own = WideOf(foot), ownHigh = foot.HighAt(own);
                (foot.Part.Position, foot.Part.Size) = (new(number * (each + Between) + (each - own) / 2, at + (highest - ownHigh) / 2), new(own, ownHigh));
            }
        }
    }
}
