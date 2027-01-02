using Godot;
using Misfits.Core;
using Misfits.Calendar;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Paper.Year;

/// <summary>How loud a story is in the chronicle. Its stars alone say it (point 3467).</summary>
internal enum Loud
{
    /// <summary>One star or two: small, in brown ink, four in a row.</summary>
    Card,
    /// <summary>Three, two side by side.</summary>
    Half,
    /// <summary>Three, alone: its picture, and the words beside it.</summary>
    Wide,
    /// <summary>Four: a band of ink, and a picture as wide as the page.</summary>
    Full,
    /// <summary>Five: the picture is the whole screen.</summary>
    Screen,
}

/// <summary>A story of the year as a newspaper prints it: what happened as its headline, never on the picture (point 3458), then the picture and its words.</summary>
internal sealed partial class Article : Pressable
{
    private const float Gap = 16, BandEdge = 34, Edge = 150, BetweenColumns = 69, PictureOfWide = .61f, FullPicture = 780, LongestLine = 1_300;
    private readonly Loud _loud;
    private readonly ArticleHead _head;
    private readonly Control _picture;
    private readonly BrownInk? _brown;
    private readonly Control? _result;
    private readonly Words? _text;
    private readonly LinesAcross? _pay;
    private readonly float _screen;
    /// <summary>An event's picture is shown whole, never cut (D-1103 point 4815). What is put together for its place fills it.</summary>
    private readonly bool _isWhole;
    private Rect2 _band;

    /// <param name="screen">How high what is in sight of the page is.</param>
    /// <param name="opens">It alone, large. The loud ones are large already.</param>
    public Article(KitTools kit, ToldStory told, ToldWords words, Key<Season> season, Loud loud, float screen, Action opens) : base(kit, opens)
    {
        (_loud, _screen, _isWhole, TextureFilter) = (loud, screen, told is ToldStory.OfEvent or ToldStory.OfNews, TextureFilterEnum.LinearWithMipmaps);
        if (IsLoud) (MouseFilter, FocusMode, MouseDefaultCursorShape) = (MouseFilterEnum.Ignore, FocusModeEnum.None, CursorShape.Arrow);
        AddChild(_head = new(words, told.Star, loud));
        _picture = ToldPicture.Of(kit, told, season);
        if (loud == Loud.Card) AddChild(_brown = new(_picture));
        else AddChild(_picture);
        if (words.Text is { } text && loud != Loud.Card) AddChild(_text = new(text, IsLoud ? TextSize.Heading : TextSize.Strong) { Wraps = true, Align = IsLoud ? HorizontalAlignment.Center : HorizontalAlignment.Left });
        if (told is not ToldStory.OfQuest quest) return;
        AddChild(_result = new ResultBlock(kit, quest.IsWon, loud == Loud.Card ? TextSize.Plain : TextSize.Heading));
        AddChild(_pay = new(kit, YearSigns.PaidBy(quest)));
    }

    private bool IsLoud => _loud is Loud.Full or Loud.Screen;

    /// <summary>So high its headline wants to be: in a row all begin their pictures at one height.</summary>
    public float HeadHigh(float wide) => _head.HighAt(wide);

    /// <summary>Gives it its place, and its height by what it says.</summary>
    /// <param name="head">So high its headline is made.</param>
    public void Lay(float wide, float? head = null)
    {
        float top = 0;
        if (_loud == Loud.Wide)
        {
            float picture = MathF.Round(wide * PictureOfWide), words = wide - picture - BetweenColumns, left = picture + BetweenColumns;
            float all = _head.HighAt(words) + Gap + (_text?.HighAt(words) ?? 0) + (_pay?.HighAt(words) ?? 0);
            _picture.Size = new(picture - 6, MathF.Round((picture - 6) / StoryPicture.Shape));
            _picture.Position = new(3, 3);
            top = Math.Max(0, (_picture.Size.Y - all) / 2);
            Put(_head, left, words, _head.HighAt(words));
            Put(_text, left, words, _text?.HighAt(words) ?? 0);
            Put(_pay, left, words, _pay?.HighAt(words) ?? 0);
            Size = new(wide, Math.Max(top, _picture.Size.Y + StoryPicture.Feet * 2));
        }
        else
        {
            float band = IsLoud ? BandEdge : 0, edge = IsLoud ? Edge : 0, high = head ?? _head.HighAt(wide - 2 * edge);
            top = band;
            Put(_head, edge, wide - 2 * edge, high);
            _band = new(0, 0, wide, high + 2 * band);
            top = IsLoud ? _band.Size.Y : top;
            (_picture.Position, _picture.Size) = PictureUnder(top, wide);
            // The ink of the headline goes on beside a picture that is as high as the screen.
            if (_loud == Loud.Screen) _band.Size = new(wide, _picture.Position.Y + _picture.Size.Y);
            top += _picture.Size.Y + StoryPicture.Feet + Gap;
            float line = IsLoud ? Math.Min(LongestLine, wide - 2 * edge) : wide;
            Put(_text, (wide - line) / 2, line, _text?.HighAt(line) ?? 0);
            Put(_pay, (wide - line) / 2, line, _pay?.HighAt(line) ?? 0);
            Size = new(wide, top);
        }
        if (_result is not null) _result.Position = new(_picture.Position.X + _picture.Size.X - _result.Size.X, _picture.Position.Y);

        void Put(Control? part, float left, float partWide, float high)
        {
            if (part is null) return;
            (part.Position, part.Size) = (new(left, top), new(partWide, high));
            top += high + Gap;
        }
    }

    /// <summary>A loud one as large as the screen shows at once: of five stars alone, of four with its headline.</summary>
    private (Vector2 Position, Vector2 Size) PictureUnder(float top, float wide)
    {
        float side = _loud == Loud.Full ? Edge : 3, room = wide - 2 * side;
        if (IsLoud && !_isWhole) return (new(side, top), new(room, _loud == Loud.Screen ? _screen : FullPicture));
        float most = _loud switch { Loud.Screen => _screen, Loud.Full => _screen - top - StoryPicture.Feet, _ => float.MaxValue }, high = MathF.Round(Math.Min(most, room / StoryPicture.Shape));
        Vector2 size = new(MathF.Min(room, MathF.Round(high * StoryPicture.Shape)), high);
        return (new(MathF.Round((wide - size.X) / 2), top), size);
    }

    public override void _Draw()
    {
        if (IsLoud) DrawRect(_band, Colours.Dark);
        if (State is PressState.Under or PressState.Pressed) DrawRect(new Rect2(_picture.Position, _picture.Size).Grow(7), Colours.Under.Line, false, 4);
        DrawFocus(new(Vector2.Zero, Size));
    }

    protected override void Changed()
    {
        if (_brown is not null) _brown.HasColours = State is PressState.Under or PressState.Pressed;
        base.Changed();
    }
}

/// <summary>A headline, the lighter line under it, and its stars.</summary>
internal sealed partial class ArticleHead : Control
{
    private const float Near = 8;
    private readonly Words _head;
    private readonly Words? _under;
    private readonly Star _star;
    private readonly float _stars;
    private readonly bool _isInTheMiddle;

    public ArticleHead(ToldWords words, Star star, Loud loud)
    {
        (MouseFilter, TextureFilter) = (MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);
        bool isOnInk = loud is Loud.Full or Loud.Screen;
        _isInTheMiddle = isOnInk;
        (TextSize letters, TextSize below, Weight weight, _stars) = loud switch
        {
            Loud.Screen => (TextSize.Shout, TextSize.Title, Weight.Heavy, 54f),
            Loud.Full => (TextSize.Headline, TextSize.Title, Weight.Heavy, 42f),
            Loud.Wide or Loud.Half => (TextSize.Masthead, TextSize.Heading, Weight.Heavy, 32f),
            _ when star.Whole == 1 => (TextSize.Strong, TextSize.Plain, Weight.Plain, 20f),
            _ => (TextSize.Heading, TextSize.Plain, Weight.Heavy, 20f),
        };
        _star = star;
        Color ink = isOnInk ? Colours.OnDark : Colours.Ink;
        HorizontalAlignment align = isOnInk ? HorizontalAlignment.Center : HorizontalAlignment.Left;
        AddChild(_head = new(loud == Loud.Screen ? words.Head.ToUpperInvariant() : words.Head, letters, weight) { Wraps = true, Align = align, Ink = ink });
        if (words.Under is { } under) AddChild(_under = new(under, below) { Wraps = true, Align = align, Ink = ink });
        Resized += Place;
    }

    public float HighAt(float wide) => _head.HighAt(wide) + (_under is null ? 0 : _under.HighAt(wide) + Near) + _stars + Near;

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    public override void _Draw() => Stars.Draw(this, new(_isInTheMiddle ? (Size.X - Stars.Wide(_star, _stars)) / 2 : 0, Size.Y - _stars), _stars, _star);

    /// <summary>It stands at the foot of its place, near its picture.</summary>
    private void Place()
    {
        float top = Math.Max(0, Size.Y - HighAt(Size.X));
        (_head.Position, _head.Size) = (new(0, top), new(Size.X, _head.HighAt(Size.X)));
        if (_under is not null) (_under.Position, _under.Size) = (new(0, top + _head.Size.Y + Near), new(Size.X, _under.HighAt(Size.X)));
        QueueRedraw();
    }
}

/// <summary>WON or LOST, on the corner of a quest's picture.</summary>
internal sealed partial class ResultBlock : Control
{
    private const float Side = 18, Above = 6;
    private readonly bool _isWon;

    public ResultBlock(KitTools kit, bool isWon, TextSize letters)
    {
        (_isWon, MouseFilter) = (isWon, MouseFilterEnum.Ignore);
        string says = kit.Book.Say(Line.Of(isWon ? "paper/won" : "paper/lost"));
        Size = new(Words.WidthOf(says, letters, Weight.Heavy) + 2 * Side, (int)letters * 1.3f + 2 * Above);
        AddChild(new Words(says, letters, Weight.Heavy) { Ink = Colours.OnDark, Align = HorizontalAlignment.Center, Size = Size });
    }

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), _isWon ? Colours.Dark : Colours.Stamp);
}
