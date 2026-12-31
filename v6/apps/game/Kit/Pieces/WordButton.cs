using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>What a press on a button means. A deed is what the box or page is for; a loss can't be taken back.</summary>
public enum Deed { Plain, Main, Loss }

public enum ButtonSize { Small = 46, Usual = 58, Large = 68 }

/// <summary>The one button of the game (points 3713, 4247): words that name the deed, on a drawn frame.</summary>
public sealed partial class WordButton : Pressable
{
    private const float LongFrom = 4.2f;
    private readonly Deed _deed;
    private readonly Words _words;
    private readonly MarginContainer _inside = new() { MouseFilter = MouseFilterEnum.Ignore };

    public WordButton(KitTools kit, Line words, Action does, Deed deed = Deed.Plain, ButtonSize size = ButtonSize.Usual) : base(kit, does)
    {
        _deed = deed;
        _words = new(kit, words, size switch { ButtonSize.Small => TextSize.Plain, ButtonSize.Usual => TextSize.Strong, _ => TextSize.Strong }, Weight.Bold)
        { Align = HorizontalAlignment.Center, GivesWay = true, SizeFlagsHorizontal = SizeFlags.ExpandFill };
        float high = (float)size, natural = Words.WidthOf(kit.Book.Say(words), size == ButtonSize.Small ? TextSize.Plain : TextSize.Strong, Weight.Bold);
        CustomMinimumSize = new(Math.Max(natural + high, high * 2.2f), high);
        _inside.AddChild(_words);
        AddChild(_inside);
        Changed();
    }

    protected override string PressSound => _deed == Deed.Plain ? "click" : "confirm";

    public override void _Draw()
    {
        Rect2 box = new(0, Down(), Size);
        Drawn.Of(Size.X > Size.Y * LongFrom ? "button-long" : "button-short").Print(this, box, Look());
        DrawFocus(box);
    }

    protected override void Changed()
    {
        if (_inside is null) return; // the base sets its state before there is anything inside
        _words.Ink = Look().Words;
        int side = (int)(CustomMinimumSize.Y * .36f);
        _inside.SetAnchorsAndOffsetsPreset(LayoutPreset.FullRect);
        _inside.AddThemeConstantOverride("margin_left", side);
        _inside.AddThemeConstantOverride("margin_right", side);
        _inside.OffsetTop = _inside.OffsetBottom = Down();
        QueueRedraw();
    }

    private float Down() => State switch { PressState.Under => -1, PressState.Pressed => 2, _ => 0 };

    private Print Look()
    {
        Print rest = _deed switch { Deed.Main => Colours.Deed, Deed.Loss => Colours.Loss, _ => Colours.Rest };
        return State switch
        {
            PressState.Impossible => Colours.Impossible,
            PressState.Under => _deed == Deed.Plain ? Colours.Under : rest.Lighter(),
            PressState.Pressed => _deed == Deed.Plain ? Colours.Pressed : rest.Darker(),
            _ => rest,
        };
    }
}
