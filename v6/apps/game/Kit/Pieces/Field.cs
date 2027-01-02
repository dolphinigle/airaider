using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>A place to write a name in.</summary>
public sealed partial class Field : MarginContainer
{
    private const float High = 62;

    /// <param name="entered">Enter was pressed.</param>
    public Field(string text, int longest, Action<string>? changed = null, Action? entered = null)
    {
        CustomMinimumSize = new(300, High);
        SizeFlagsHorizontal = SizeFlags.ExpandFill;
        foreach (string side in new[] { "margin_left", "margin_right" }) AddThemeConstantOverride(side, 20);
        Line = new() { Text = text, MaxLength = longest, Flat = true, CaretBlink = true, SelectAllOnFocus = true, ContextMenuEnabled = false };
        Line.AddThemeFontOverride("font", Type.Of(Weight.Bold));
        Line.AddThemeFontSizeOverride("font_size", (int)TextSize.Strong);
        foreach (string colour in new[] { "font_color", "caret_color", "font_selected_color" }) Line.AddThemeColorOverride(colour, Colours.Ink);
        Line.AddThemeColorOverride("font_placeholder_color", Colours.Faint);
        Line.AddThemeColorOverride("selection_color", Colours.Sunk);
        foreach (string look in new[] { "normal", "focus", "read_only" }) Line.AddThemeStyleboxOverride(look, new StyleBoxEmpty());
        Line.TextChanged += now => changed?.Invoke(now);
        Line.TextSubmitted += _ => entered?.Invoke();
        Line.FocusEntered += QueueRedraw;
        Line.FocusExited += QueueRedraw;
        AddChild(Line);
    }

    public LineEdit Line { get; }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        Drawn.Of("field").Print(this, box, Line.HasFocus() ? Colours.Under with { Line = Colours.Ink } : Colours.Rest);
        if (Line.HasFocus()) DrawRect(box.Grow(4), Colours.Focus, false, 3, true);
    }
}
