using System.Diagnostics;
using Godot;
using Misfits.Calendar;
using Misfits.Content;
using Misfits.Core;
using Misfits.Events;
using Misfits.Game.Board;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Paper;
using Misfits.Game.Paper.Year;
using Misfits.Records;
using Misfits.Retirement;
using Misfits.Views;

namespace Misfits.Game.People.Memories;

/// <summary>
/// A memory in its year: the picture at the left, always at the same edge, and what happened. How rare it is, only its size and the colour round it say
/// (point 4160). It is made when it first comes in sight: a long life has hundreds.
/// </summary>
internal sealed partial class MemoryCard : MemoryFrame
{
    private const float Small = 112, Middle = 176, Large = 226, PictureWide = 296, Below = 14, TextGap = 26;
    private readonly float _high;

    public MemoryCard(KitTools kit, MemoryView memory, IReadOnlyDictionary<Id<NewsStory>, StoryWords> stories, Action? opens, float wide) : base(kit, memory, stories, opens)
    {
        _high = memory.Rarity >= MemoryRarity.Epic ? Large : memory.Rarity > MemoryRarity.Common || memory.Story is not null ? Middle : Small;
        Size = new(wide, _high + Below);
    }

    protected override Rect2 Whole => new(0, 0, Size.X, _high);

    protected override void Lay()
    {
        float high = _high - 2 * Border, left = Border + PictureWide + TextGap, wide = Size.X - left - TextGap;
        AddWash(new(Border, Border, Size.X - 2 * Border, high), isDownwards: false);
        AddPicture(new(Border, Border, PictureWide, high));
        Words says = Says(_high > Small ? TextSize.Heading : TextSize.Strong);
        float first = says.HighAt(wide), second = Memory.Below is null ? 0 : 34, top = (_high - first - second) / 2;
        (says.Position, says.Size) = (new(left, top), new(wide, first));
        AddChild(says);
        if (Memory.Below is { } below) AddChild(new Words(Kit, below, TextSize.Plain) { Ink = Colours.Faint, GivesWay = true, Position = new(left, top + first), Size = new(wide, second) });
    }
}

/// <summary>One of the greatest: the picture large, and under it what happened and when.</summary>
internal sealed partial class LargeMemory : MemoryFrame
{
    private const float High = 470, PictureHigh = 306, Edge = 18, WhenHigh = 34;
    private readonly Line _when;

    public LargeMemory(KitTools kit, MemoryView memory, IReadOnlyDictionary<Id<NewsStory>, StoryWords> stories, Line when, Action? opens, float wide) : base(kit, memory, stories, opens) => (_when, Size) = (when, new(wide, High));

    protected override Rect2 Whole => new(Vector2.Zero, Size);

    protected override void Lay()
    {
        float wide = Size.X - 2 * Edge;
        AddWash(new(Border, Border, Size.X - 2 * Border, High - 2 * Border), isDownwards: true);
        AddPicture(new(Border, Border, Size.X - 2 * Border, PictureHigh));
        Words says = Says(TextSize.Heading);
        float first = Math.Min(says.HighAt(wide), High - PictureHigh - 2 * Border - WhenHigh - Edge);
        (says.Position, says.Size) = (new(Edge, Border + PictureHigh + Edge / 2), new(wide, first));
        AddChild(says);
        AddChild(new Words(Kit, _when, TextSize.Plain) { Ink = Colours.Faint, GivesWay = true, Position = new(Edge, High - Border - WhenHigh - Edge / 2), Size = new(wide, WhenHigh) });
    }
}

/// <summary>What both have: the border and the wash of its rarity, its picture, and its words.</summary>
internal abstract partial class MemoryFrame : Pressable
{
    protected const float Border = 7;
    private const float IconShare = .62f, WashTo = .5f;
    private readonly IReadOnlyDictionary<Id<NewsStory>, StoryWords> _stories;
    private readonly bool _opens;
    private bool _isLaid;

    protected MemoryFrame(KitTools kit, MemoryView memory, IReadOnlyDictionary<Id<NewsStory>, StoryWords> stories, Action? opens) : base(kit, opens ?? (() => { }))
    {
        (Memory, _stories, _opens) = (memory, stories, opens is not null);
        if (_opens) return;
        (MouseFilter, FocusMode) = (MouseFilterEnum.Ignore, FocusModeEnum.None);
    }

    protected MemoryView Memory { get; }
    /// <summary>The card itself, without the room it keeps below.</summary>
    protected abstract Rect2 Whole { get; }
    protected override string PressSound => "confirm";
    private Color Rarity => ColourOf(Memory.Rarity);

    public static Color ColourOf(MemoryRarity rarity) => rarity == MemoryRarity.Mythic ? Colours.Mythic : Colours.Rarity((int)rarity + 1);

    protected abstract void Lay();

    public override void _Ready()
    {
        // It comes into sight and goes again as the page is scrolled.
        if (_isLaid) return;
        _isLaid = true;
        Lay();
    }

    public override void _Draw()
    {
        DrawRect(Whole, State == PressState.Under ? Colours.PickedCard : Colours.Card);
        DrawRect(Whole.Grow(-Border / 2), Rarity, false, Border);
        DrawFocus(Whole);
    }

    /// <summary>Its colour behind the picture, that fades towards the words.</summary>
    protected void AddWash(Rect2 at, bool isDownwards)
    {
        Color wash = Colours.Card.Lerp(Rarity, .45f);
        AddChild(new TextureRect
        {
            Texture = new GradientTexture2D { Width = isDownwards ? 4 : 64, Height = isDownwards ? 64 : 4, FillFrom = Vector2.Zero, FillTo = isDownwards ? new(0, 1) : new(1, 0), Gradient = new() { Colors = [wash, wash, wash with { A = 0 }], Offsets = [0, WashTo / 2, isDownwards ? 1 : WashTo] } },
            ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize,
            Position = at.Position,
            Size = at.Size,
            MouseFilter = MouseFilterEnum.Ignore,
        });
    }

    protected void AddPicture(Rect2 at)
    {
        Control picture = Memory.Shown switch
        {
            MemoryShown.OfStory story => new PictureBox(Kit, StoryPicture.OrStandIn(Kit, story.Story.Picture), fills: true),
            MemoryShown.OfPlace place => new PictureBox(Kit, NoticePicture.RoomOf(Kit, place.Where, Memory.Season), fills: true),
            MemoryShown.OfPerson person => new PictureBox(Kit, $"people/{person.Who.Look}/face-1", fills: true),
            MemoryShown.OfAward won => new AwardFrame(Kit, won.Award, won.Who),
            MemoryShown.OfSkill skill => new Icon(Kit, Signs.Of(skill.Skill), null),
            MemoryShown.OfGood good => new Icon(Kit, "goods/" + good.Good, null),
            MemoryShown.OfKind kind => new Icon(Kit, SignOf(kind.Kind), null),
            _ => throw new UnreachableException($"Nobody says what {Memory.Shown} looks like."),
        };
        picture.CustomMinimumSize = Vector2.Zero;
        // A face is square and a woodcut small: they stand in the middle of its colour.
        float side = picture is Icon ? at.Size.Y * IconShare : at.Size.Y;
        bool isSquare = picture is Icon || Memory.Shown is MemoryShown.OfPerson;
        (picture.Size, picture.Position) = isSquare ? (new(side, side), at.Position + (at.Size - new Vector2(side, side)) / 2) : (at.Size, at.Position);
        AddChild(picture);
    }

    protected Words Says(TextSize letters) => new(Kit, WithItsTitle(Memory.Says), letters, Weight.Heavy) { Wraps = true };

    /// <summary>A story's title has been looked up already; the book would look for it on the disk, in the middle of a picture.</summary>
    private Line WithItsTitle(Line says) => Memory.Story is { } story && _stories.TryGetValue(story.Story.Id, out StoryWords? words)
        ? says with { With = says.With.Select(slot => slot.Said is StoryTitle ? slot with { Said = new Word(words.Title) } : slot).ToSeq() } : says;

    private static string SignOf(Key<MemoryKind> kind) => kind.Name switch
    {
        "healed" => Signs.Is + "healed",
        "hurt" => Signs.Is + "hurt",
        "lent" => Signs.Is + "on-loan",
        "lesson" => Signs.Is + "teaching",
        _ => "paper-and-events/year-with-us",
    };
}

/// <summary>A week's name between the branches of its season.</summary>
internal sealed partial class WeekLine : Control
{
    private const float High = 84, Branch = 250, Gap = 22;

    public WeekLine(KitTools kit, Key<Season> season, Line name, float wide)
    {
        (Size, MouseFilter) = (new(wide, High), MouseFilterEnum.Ignore);
        string week = kit.Book.Say(name);
        float letters = Words.WidthOf(week, TextSize.Heading, Weight.Heavy) + 2, left = (wide - letters) / 2;
        AddChild(new Words(week, TextSize.Heading, Weight.Heavy) { Align = HorizontalAlignment.Center, Position = new(left, 0), Size = new(letters, High) });
        AddChild(new PictureBox(kit, $"paper/screens/year/{season}-left") { Position = new(left - Gap - Branch, 8), Size = new(Branch, High - 16) });
        AddChild(new PictureBox(kit, $"paper/screens/year/{season}-right") { Position = new(left + letters + Gap, 8), Size = new(Branch, High - 16) });
    }
}
