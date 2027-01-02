using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>A place to write a few sentences in.</summary>
public sealed partial class LongField : MarginContainer
{
    private readonly TextEdit _text = new() { WrapMode = TextEdit.LineWrappingMode.Boundary, CaretBlink = true, ContextMenuEnabled = false, ScrollFitContentHeight = false };

    public LongField(int longest, float high, Action<string> changed)
    {
        CustomMinimumSize = new(300, high);
        SizeFlagsHorizontal = SizeFlags.ExpandFill;
        foreach (string side in new[] { "margin_left", "margin_right" }) AddThemeConstantOverride(side, 20);
        foreach (string side in new[] { "margin_top", "margin_bottom" }) AddThemeConstantOverride(side, 10);
        Field.Dress(_text, TextSize.Plain);
        _text.TextChanged += () =>
        {
            // Godot's own has no limit.
            if (_text.Text.Length > longest)
            {
                (int line, int column) = (_text.GetCaretLine(), _text.GetCaretColumn());
                _text.Text = _text.Text[..longest];
                _text.SetCaretLine(line);
                _text.SetCaretColumn(column);
            }
            changed(_text.Text);
        };
        _text.FocusEntered += QueueRedraw;
        _text.FocusExited += QueueRedraw;
        AddChild(_text);
    }

    /// <summary>Set from outside, it tells nobody.</summary>
    public string Text
    {
        get => _text.Text;
        set { if (_text.Text != value) _text.Text = value; }
    }

    public bool IsBeingWritten => _text.HasFocus();

    public override void _Draw() => Field.Frame(this, _text.HasFocus());
}
