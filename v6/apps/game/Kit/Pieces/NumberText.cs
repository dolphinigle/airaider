using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>A number with, if there is one, its change or what it would become. When it gets another value it counts there.</summary>
public sealed partial class NumberText : HBoxContainer
{
    private const double Counts = .4;
    private readonly TextSize _size;
    private readonly Words _now;
    private Words? _beside;
    private Tween? _counting;
    private Amount _shown;

    public NumberText(Amount now, TextSize size = TextSize.Strong)
    {
        (_size, _shown) = (size, now);
        _now = new(Numbers.Rounded(now), size, Weight.Bold);
        AddThemeConstantOverride("separation", 8);
        AddChild(_now);
    }

    public Color Ink { init => _now.Ink = value; }

    /// <summary>"+3" behind it, green or red.</summary>
    public NumberText WithChange(Amount change)
    {
        Beside(Numbers.Change(change), change < Amount.Zero, isSmaller: true);
        return this;
    }

    /// <summary>What it would become: from, an arrow, to.</summary>
    /// <param name="isWorse">Not every number is better when it is higher.</param>
    public NumberText Becoming(Amount to, bool isWorse)
    {
        Beside(Numbers.Rounded(to), isWorse, isSmaller: false);
        AddChild(new Pointer((float)_size) { Colour = isWorse ? Colours.Bad : Colours.Good });
        MoveChild(_beside!, -1);
        return this;
    }

    public void CountTo(Amount to)
    {
        Amount from = _shown;
        _counting?.Kill();
        _counting = CreateTween();
        _counting.TweenMethod(Callable.From((double way) => Set(way >= 1 ? to : new Amount(from.Hundredths + (long)((to.Hundredths - from.Hundredths) * way)))), 0.0, 1.0, Counts)
            .SetEase(Tween.EaseType.Out).SetTrans(Tween.TransitionType.Cubic);
    }

    private void Set(Amount now)
    {
        _shown = now;
        _now.Text = Numbers.Rounded(now);
    }

    private void Beside(string text, bool isBad, bool isSmaller)
    {
        _beside = new(text, isSmaller ? Smaller(_size) : _size, Weight.Bold) { Ink = isBad ? Colours.Bad : Colours.Good };
        AddChild(_beside);
    }

    private static TextSize Smaller(TextSize size) => size switch { TextSize.Key => TextSize.Heading, TextSize.Title => TextSize.Strong, TextSize.Heading => TextSize.Plain, _ => TextSize.Small };

    /// <summary>The small arrow between two numbers; the font has none that is sturdy enough.</summary>
    private sealed partial class Pointer : Control
    {
        public Pointer(float size) => (CustomMinimumSize, MouseFilter) = (new(size * .5f, size), MouseFilterEnum.Ignore);
        public Color Colour { get; init; }
        public override void _Draw() => DrawColoredPolygon([new(0, Size.Y * .3f), new(Size.X, Size.Y / 2), new(0, Size.Y * .7f)], Colour);
    }
}
