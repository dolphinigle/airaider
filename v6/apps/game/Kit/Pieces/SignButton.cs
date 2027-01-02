using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>A round button with one drawn sign: close, back, more, less, sort. As it has no words, its name always stands under the pointer.</summary>
public sealed partial class SignButton : Pressable
{
    private readonly string _sign;
    private Icon? _icon;
    private bool _isQuestion;

    /// <param name="sign">Its drawing: cross, arrow, plus, minus, tick, sort, funnel or glass.</param>
    public SignButton(KitTools kit, string sign, Line name, Action does, float size = 48) : base(kit, does)
    {
        _sign = sign;
        Tip = new(name);
        CustomMinimumSize = new(size, size);
        SizeFlagsHorizontal = SizeFlags.ShrinkCenter;
        SizeFlagsVertical = SizeFlags.ShrinkCenter;
    }

    /// <summary>With an icon in the place of a drawn sign.</summary>
    public static SignButton WithIcon(KitTools kit, string icon, Line name, Action does, float size = 48)
    {
        SignButton button = new(kit, "", name, does, size) { _icon = new Icon(kit, icon, null) { Position = new(size * .2f, size * .2f), Size = new(size * .6f, size * .6f), CustomMinimumSize = Vector2.Zero } };
        button.AddChild(button._icon);
        return button;
    }

    /// <summary>With a question mark: it explains what it lies on.</summary>
    public static SignButton Explaining(KitTools kit, Line name, Action does, float size = 48) => new(kit, "", name, does, size) { _isQuestion = true };

    internal string Sign => _sign;

    /// <summary>A dark disc with a gilt ring, for a page that lies over the whole fort.</summary>
    public bool IsDark { get; init; }

    /// <summary>The arrow is drawn pointing to the left.</summary>
    public bool IsMirrored { get; init; }

    protected override string PressSound => _sign is "cross" or "arrow" && !IsMirrored ? "back" : "click";

    public override void _Draw()
    {
        Print look = State switch { PressState.Impossible => Colours.Impossible, _ when IsDark => State == PressState.Under ? Colours.DarkUnder : Colours.DarkRest, PressState.Under => Colours.Under, PressState.Pressed => Colours.Pressed, _ => Colours.Rest };
        Rect2 box = new(Vector2.Zero, Size);
        Drawn.Of("button-round").Print(this, box, look);
        // The ring's two lines are thin; so that the pointer is felt, the sign grows a little too.
        float within = State == PressState.Under ? .25f : .28f;
        if (_icon is not null) _icon.IsGrey = State == PressState.Impossible;
        else if (_isQuestion) QuestionSign.Mark(this, Size * new Vector2(.5f, .55f), (int)(Size.X * .58f), look.Line);
        else
        {
            if (IsMirrored) DrawSetTransform(new(Size.X, 0), 0, new(-1, 1));
            Drawn.Of(_sign).Stamp(this, box.Grow(-Size.X * within), IsDark || State == PressState.Impossible ? look.Words : look.Line);
            DrawSetTransform(Vector2.Zero);
        }
        DrawFocus(box);
    }
}
