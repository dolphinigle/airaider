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
        Dress(Line, TextSize.Strong);
        Line.TextChanged += now => changed?.Invoke(now);
        Line.TextSubmitted += _ => entered?.Invoke();
        Line.FocusEntered += QueueRedraw;
        Line.FocusExited += QueueRedraw;
        AddChild(Line);
    }

    public LineEdit Line { get; }

    public override void _Draw()
    {
        Frame(this, Line.HasFocus());
    }

    /// <summary>Letters as on paper, and no frame of Godot's.</summary>
    internal static void Dress(Control writes, TextSize letters)
    {
        writes.AddThemeFontOverride("font", Type.Of(Weight.Bold));
        writes.AddThemeFontSizeOverride("font_size", (int)letters);
        foreach (string colour in new[] { "font_color", "caret_color", "font_selected_color" }) writes.AddThemeColorOverride(colour, Colours.Ink);
        writes.AddThemeColorOverride("font_placeholder_color", Colours.Faint);
        writes.AddThemeColorOverride("selection_color", Colours.Sunk);
        foreach (string look in new[] { "normal", "focus", "read_only" }) writes.AddThemeStyleboxOverride(look, new StyleBoxEmpty());
    }

    internal static void Frame(Control field, bool hasFocus)
    {
        Rect2 box = new(Vector2.Zero, field.Size);
        // A high field has the same edges as one of a single line.
        Drawn.Of("field").Print(field, box, hasFocus ? Colours.Under with { Line = Colours.Ink } : Colours.Rest, Math.Min(box.Size.Y, High));
        if (hasFocus) field.DrawRect(box.Grow(4), Colours.Focus, false, 3, true);
    }
}
