using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>A round button with one drawn sign: close, back, more, less, sort. As it has no words, its name always stands under the pointer.</summary>
public sealed partial class SignButton : Pressable
{
    private readonly string _sign;

    /// <param name="sign">Its drawing: cross, arrow, plus, minus, tick, sort, funnel or glass.</param>
    public SignButton(KitTools kit, string sign, Line name, Action does, float size = 48) : base(kit, does)
    {
        _sign = sign;
        Tip = new(name);
        CustomMinimumSize = new(size, size);
        SizeFlagsHorizontal = SizeFlags.ShrinkCenter;
        SizeFlagsVertical = SizeFlags.ShrinkCenter;
    }

    /// <summary>The arrow is drawn pointing to the left.</summary>
    public bool IsMirrored { get; init; }

    protected override string PressSound => _sign is "cross" or "arrow" && !IsMirrored ? "back" : "click";

    public override void _Draw()
    {
        Print look = State switch { PressState.Under => Colours.Under, PressState.Pressed => Colours.Pressed, PressState.Impossible => Colours.Impossible, _ => Colours.Rest };
        Rect2 box = new(Vector2.Zero, Size);
        Drawn.Of("button-round").Print(this, box, look);
        // The ring's two lines are thin; so that the pointer is felt, the sign grows a little too.
        float within = State == PressState.Under ? .25f : .28f;
        if (IsMirrored) DrawSetTransform(new(Size.X, 0), 0, new(-1, 1));
        Drawn.Of(_sign).Stamp(this, box.Grow(-Size.X * within), look.Line);
        DrawSetTransform(Vector2.Zero);
        DrawFocus(box);
    }
}
