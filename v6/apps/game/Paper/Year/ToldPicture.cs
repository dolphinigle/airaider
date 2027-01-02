using System.Diagnostics;
using Godot;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Game.Board;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Paper.Retired;
using Misfits.Views;

namespace Misfits.Game.Paper.Year;

/// <summary>The picture of what is told of a week, with its people before it. Nobody's name is on it: they stand in its words.</summary>
internal static class ToldPicture
{
    public static bool HasPeople(ToldStory told) => told switch
    {
        ToldStory.OfEvent { Story.Cast.Count: 0 } or ToldStory.OfNews { News.Cast.Count: 0 } => false,
        ToldStory.OfRetirement { Story.IsBack: false } => false,
        _ => true,
    };

    /// <param name="staysInside">Nobody steps over its frame: in a small one they would look cut off.</param>
    public static Control Of(KitTools kit, ToldStory told, Key<Season> season, bool staysInside = false) => told switch
    {
        ToldStory.OfEvent { Story: var story } => new StoryPicture(kit, story.Picture, story.Cast, hasNames: false) { StaysInside = staysInside },
        ToldStory.OfNews { News: var news } => new StoryPicture(kit, news.Picture, news.Cast, hasNames: false) { StaysInside = staysInside },
        ToldStory.OfRetirement { Story: var story } => new HomePicture(kit, story.Life, stepsOut: story.IsBack && !staysInside),
        ToldStory.OfQuest quest => new QuestPicture(kit, quest, season) { StaysInside = staysInside },
        _ => throw new UnreachableException($"Nobody says what {told} looks like."),
    };
}

/// <summary>A quest that is over: where its last fight was, our people at the left, and at the right whom they met there. It is put together from the game's own pictures.</summary>
internal sealed partial class QuestPicture : Control
{
    private const float Frame = 3, PersonHigh = .58f, Over = 12, Feet = 9;
    // The foes stand where our people don't; their leader before the others.
    private static readonly float[] Along = [.74f, .6f, .9f];
    private readonly KitTools _kit;
    private readonly ToldStory.OfQuest _quest;
    private readonly Key<Season> _season;
    private readonly CastRow _squad;
    private NoticePicture? _scene;

    /// <summary>Nobody steps over its lower edge: in a small frame they would look cut off.</summary>
    public bool StaysInside { get; init; }

    public QuestPicture(KitTools kit, ToldStory.OfQuest quest, Key<Season> season)
    {
        (_kit, _quest, _season, MouseFilter) = (kit, quest, season, MouseFilterEnum.Ignore);
        AddChild(_squad = new(kit, quest.Squad.Select(one => one.Who).ToSeq(), hasNames: false));
        Resized += Place;
    }

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    public override void _Draw() => DrawRect(new Rect2(Vector2.Zero, Size).Grow(Frame), Colours.Ink);

    private void Place()
    {
        if (!IsInsideTree() || Size.X <= 0 || _scene?.Size == Size) return;
        _scene?.QueueFree();
        AddChild(_scene = new(_kit, _quest.Where, _quest.Foes, _season, Size, GetViewport().GetStretchTransform().Scale.X, Along));
        MoveChild(_scene, 0);
        float high = Size.Y * PersonHigh;
        (_squad.Position, _squad.Size) = (StaysInside ? new(0, Size.Y - Feet - high) : new(-Over, Size.Y + Feet - high), new(Size.X * Along[1], high));
    }
}

/// <summary>Such a picture with its headline on it, pale on dark: how the front shows the year before.</summary>
internal sealed partial class TitledPicture : Control
{
    private const float Edge = 14, Melts = 1.5f;
    private static readonly GradientTexture2D Shade = new() { Width = 8, Height = 32, FillFrom = Vector2.Zero, FillTo = new(0, 1), Gradient = new() { Colors = [Colours.Dark with { A = .86f }, Colours.Dark with { A = .66f }, Colours.Dark with { A = 0 }], Offsets = [0, .6f, 1] } };
    private readonly Control _picture;
    private readonly TextureRect _shade = new() { Texture = Shade, ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize, MouseFilter = MouseFilterEnum.Ignore };
    private readonly Words _title;

    public TitledPicture(KitTools kit, ToldStory told, ToldWords words, Key<Season> season, TextSize letters)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        _title = new(words.Head, letters, Weight.Heavy) { Wraps = true, Ink = Colours.OnDark };
        foreach (Control part in new[] { _picture = ToldPicture.Of(kit, told, season), _shade, _title }) AddChild(part);
        Resized += Place;
    }

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    private void Place()
    {
        float wide = Size.X - 2 * Edge, high = _title.HighAt(wide);
        _picture.Size = Size;
        (_title.Position, _title.Size) = (new(Edge, Edge / 2), new(wide, high));
        _shade.Size = new(Size.X, Math.Min(Size.Y, high * Melts + Edge));
    }
}
