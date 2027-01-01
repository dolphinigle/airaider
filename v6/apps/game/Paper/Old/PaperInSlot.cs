using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Paper.Old;

/// <summary>A week's paper on its shelf: its front made small, and on top of it the stars of what happened. It comes a little nearer under the pointer.</summary>
internal sealed partial class PaperInSlot : Pressable
{
    private const float Edge = 15, Head = 28, Label = 34, Lifts = 7, StarHigh = 34, MiddleStar = 1.4f, Rule = 2;
    private const double Near = .12;
    private readonly Control _paper = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly TextureRect _sheet = new() { Texture = Printed.Of("old-paper"), ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize, MouseFilter = MouseFilterEnum.Ignore, TextureFilter = TextureFilterEnum.LinearWithMipmaps };
    private readonly PictureBox _picture;
    private readonly Words _name;
    private readonly Words? _masthead;
    private readonly OnTop _onTop;
    private bool _isNear;

    public PaperInSlot(KitTools kit, PaperOfWeekView week, string company, Action opens) : base(kit, opens)
    {
        AddChild(_paper);
        foreach (Control part in new Control[] { _sheet, _picture = new(kit, PictureOf(kit, week), fills: true), _name = WeekName(kit, week.OfYear), _onTop = new(week.Star) }) _paper.AddChild(part);
        if (week.Star is null) _paper.AddChild(_masthead = new(kit.Book.Say(Line.Of("paper/title", ("company", new Word(company)))), TextSize.Small, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true });
        Resized += Place;
    }

    protected override string PressSound => "confirm";

    /// <summary>Where somebody's leaving was the front, or nothing, or it is still to be drawn, the season's land stands for it.</summary>
    public static string PictureOf(KitTools kit, PaperOfWeekView week) => week.Picture is { } picture && kit.Pictures.Has(picture) ? picture : $"paper/screens/{week.Season}-title";

    public static Words WeekName(KitTools kit, int ofYear) => new(kit, Line.Of("paper/week-of-year", ("week", Amount.Of(ofYear))), TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true };

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    public override void _Draw() => DrawFocus(new(Vector2.Zero, Size));

    protected override void Changed()
    {
        base.Changed();
        bool isNear = State is PressState.Under;
        if (isNear == _isNear || !IsInsideTree()) return;
        _isNear = isNear;
        CreateTween().SetTrans(Tween.TransitionType.Cubic).SetEase(Tween.EaseType.Out).TweenProperty(_paper, "position:y", isNear ? -Lifts : 0, Near);
    }

    private void Place()
    {
        float wide = Size.X - 2 * Edge;
        (_paper.Size, _sheet.Size, _onTop.Size) = (Size, Size, Size);
        (_picture.Position, _picture.Size) = (new(Edge, Edge + Head), new(wide, Size.Y - Edge - Head - Label - Edge / 2));
        (_name.Position, _name.Size) = (new(Edge, Size.Y - Label - Edge / 2), new(wide, Label));
        if (_masthead is not null) (_masthead.Position, _masthead.Size) = (new(Edge, Edge), new(wide, Head - 4));
    }

    /// <summary>The printer's lines round the picture, and the stars.</summary>
    private sealed partial class OnTop : Control
    {
        private readonly Star? _stars;
        public OnTop(Star? stars) => (_stars, MouseFilter, TextureFilter) = (stars, MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);

        public override void _Draw()
        {
            float right = Size.X - Edge, top = Edge + Head, foot = Size.Y - Edge / 2 - Label;
            DrawRect(new(Edge, top, right - Edge, foot - top), Colours.Ink, false, Rule);
            if (_stars is not { } stars) return;
            foreach (float y in new[] { Edge + 8, Edge + 15 }) DrawLine(new(Edge, y), new(right, y), Colours.Ink, Rule);
            if (stars != Star.Highest)
            {
                Stars.Draw(this, new((Size.X - Stars.Wide(stars, StarHigh)) / 2, Edge - StarHigh / 3), StarHigh, stars);
                return;
            }
            // Of five the middle one is the largest (point 3528).
            float big = StarHigh * MiddleStar, side = Stars.Wide(Star.Of(2), StarHigh), left = (Size.X - big) / 2;
            Stars.Draw(this, new(left - side, Edge - StarHigh / 3), StarHigh, Star.Of(2));
            Stars.Draw(this, new(left + big, Edge - StarHigh / 3), StarHigh, Star.Of(2));
            Stars.Draw(this, new(left, Edge - StarHigh / 3 - (big - StarHigh) * .7f), big, Star.Of(1));
        }
    }
}

/// <summary>A slot whose paper hasn't come out: only its week's name on the shelf.</summary>
internal sealed partial class EmptySlot : Control
{
    public const float LabelHigh = 38;
    private readonly TextureRect _label = new() { Texture = Printed.Of("parchment"), ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize, MouseFilter = MouseFilterEnum.Ignore, TextureFilter = TextureFilterEnum.LinearWithMipmaps };
    private readonly Words _name;

    public EmptySlot(KitTools kit, int ofYear)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        AddChild(_label);
        AddChild(_name = PaperInSlot.WeekName(kit, ofYear));
        Resized += Place;
    }

    public override void _Ready() => Place();

    private void Place() => (_label.Position, _label.Size, _name.Position, _name.Size) = (new(0, Size.Y - LabelHigh), new(Size.X, LabelHigh), new(0, Size.Y - LabelHigh), new(Size.X, LabelHigh));
}

/// <summary>The office cat, asleep: it breathes.</summary>
internal sealed partial class SleepingCat : Control
{
    private const double Breath = 1.9;
    private const float Rises = 1.035f;
    private readonly TextureRect _cat = new() { Texture = Printed.Of("cat"), ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize, MouseFilter = MouseFilterEnum.Ignore, TextureFilter = TextureFilterEnum.LinearWithMipmaps };

    public SleepingCat()
    {
        MouseFilter = MouseFilterEnum.Ignore;
        AddChild(_cat);
        Resized += Place;
    }

    public override void _Ready()
    {
        Place();
        Tween breathes = CreateTween().SetLoops().SetTrans(Tween.TransitionType.Sine).SetEase(Tween.EaseType.InOut);
        breathes.TweenProperty(_cat, "scale:y", Rises, Breath);
        breathes.TweenProperty(_cat, "scale:y", 1, Breath);
    }

    private void Place() => (_cat.Size, _cat.PivotOffset) = (Size, new(Size.X / 2, Size.Y));
}
