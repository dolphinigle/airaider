using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>What a press on a button means. A deed is what the box or page is for; a loss can't be taken back.</summary>
public enum Deed { Plain, Main, Loss }

/// <summary>How high it is. Onward: only by <see cref="Pieces.Onward"/>.</summary>
public enum ButtonSize { Small = 46, Usual = 58, Large = 68, Onward = 96 }

/// <summary>The one button of the game (points 3713, 4247): words that name the deed, on a drawn frame; with an icon before them and a price behind them if it has any.</summary>
public sealed partial class WordButton : Pressable
{
    private const float LongFrom = 4.2f, IconShare = .62f;
    private const int LeastLetters = 12;
    private readonly Deed _deed;
    private readonly float _high;
    private readonly Words _words;
    private readonly HBoxContainer _inside = new() { MouseFilter = MouseFilterEnum.Ignore, Alignment = BoxContainer.AlignmentMode.Center };
    private readonly Icon? _icon;
    private readonly (Icon Icon, Words HowMuch)? _price;
    private readonly Working _working;

    /// <param name="icon">Which icon says the same as the words; or somebody's face: "people/…/face-1".</param>
    /// <param name="price">What it takes: an icon and how much.</param>
    public WordButton(KitTools kit, Line words, Action does, Deed deed = Deed.Plain, ButtonSize size = ButtonSize.Usual, string? icon = null, (string Icon, Amount HowMuch)? price = null) : base(kit, does)
    {
        (_deed, _high) = (deed, (float)size);
        TextSize letters = size switch { ButtonSize.Small => TextSize.Plain, ButtonSize.Usual => TextSize.Strong, ButtonSize.Large => TextSize.Heading, _ => TextSize.Title };
        // The big ones are signs (point 4465).
        bool isSign = size >= ButtonSize.Large;
        Weight weight = isSign ? Weight.Heavy : Weight.Bold;
        string says = kit.Book.Say(words);
        float high = (float)size, wide = Words.WidthOf(says, letters, weight, isSign);
        _words = new(says, letters, weight) { IsSign = isSign, Align = HorizontalAlignment.Center, GivesWay = true, Least = LeastLetters, SizeFlagsHorizontal = SizeFlags.ExpandFill, SizeFlagsStretchRatio = 1 };
        _inside.AddThemeConstantOverride("separation", 10);
        if (icon is not null)
        {
            _inside.AddChild(_icon = Beside(kit, icon, high));
            wide += _icon.CustomMinimumSize.X + 10;
        }
        _inside.AddChild(_words);
        if (price is { } costs)
        {
            _price = (Beside(kit, costs.Icon, high), new(Numbers.Rounded(costs.HowMuch), letters, Weight.Bold));
            _inside.AddChild(_price.Value.Icon);
            _inside.AddChild(_price.Value.HowMuch);
            wide += _price.Value.Icon.CustomMinimumSize.X + Words.WidthOf(_price.Value.HowMuch.Text, letters, Weight.Bold) + 20;
        }
        CustomMinimumSize = new(Math.Max(wide + high, high * 2.2f), high);
        AddChild(_inside);
        AddChild(_working = new(kit, isWholePage: false));
        Resized += Changed;
        Changed();
    }

    protected override string PressSound => _deed == Deed.Plain ? "click" : "confirm";

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Changed();

    public override void _Draw()
    {
        Rect2 box = new(0, Down(), Size);
        Drawn.Of(Size.X > Size.Y * LongFrom ? "button-long" : "button-short").Print(this, box, Look());
        DrawFocus(box);
    }

    protected override void Changed()
    {
        if (_working is null) return; // the base sets its state before there is anything inside
        float side = _high * .36f;
        (_inside.Position, _inside.Size) = (new(side, Down()), new(Size.X - 2 * side, Size.Y));
        _words.Ink = Look().Words;
        if (_icon is not null) _icon.IsGrey = State == PressState.Impossible;
        if (_price is var (icon, howMuch)) (icon.IsGrey, howMuch.Ink) = (State == PressState.Impossible, Look().Words);
        // The words stay: the hourglass lies on the corner, so that nothing jumps.
        (_working.Visible, _working.Position) = (State == PressState.Working, new(Size.X - _working.CustomMinimumSize.X, -6));
        QueueRedraw();
    }

    private static Icon Beside(KitTools kit, string key, float high)
    {
        Icon icon = key.StartsWith("people/", StringComparison.Ordinal) ? Icon.OfPicture(kit, key, null, default) : new(kit, key, null);
        icon.CustomMinimumSize = new Vector2(high, high) * IconShare;
        return icon;
    }

    private float Down() => State switch { PressState.Under => -1, PressState.Pressed => 2, _ => 0 };

    private Print Look() => LookOf(_deed, State);

    internal static Print LookOf(Deed deed, PressState state)
    {
        Print rest = deed switch { Deed.Main => Colours.Deed, Deed.Loss => Colours.Loss, _ => Colours.Rest };
        return state switch
        {
            PressState.Impossible => Colours.Impossible,
            PressState.Under => deed == Deed.Plain ? Colours.Under : rest.Lighter(),
            PressState.Pressed => deed == Deed.Plain ? Colours.Pressed : rest.Darker(),
            _ => rest,
        };
    }
}
