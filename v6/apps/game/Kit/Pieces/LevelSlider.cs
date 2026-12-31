using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>A whole number from 0 to 100, dragged or moved with the arrow keys; it stands beside its track.</summary>
public sealed partial class LevelSlider : Control
{
    private const float High = 42, Track = 20, Knob = 38, Digits = 62;
    private const int Most = 100, Step = 5;
    private readonly Action<int> _moved;
    private readonly Words _says;
    private bool _isHeld;

    public LevelSlider(int now, Action<int> moved)
    {
        (_moved, Now) = (moved, now);
        CustomMinimumSize = new(420, High);
        FocusMode = FocusModeEnum.All;
        MouseDefaultCursorShape = CursorShape.PointingHand;
        _says = new($"{now}", TextSize.Strong, Weight.Bold) { Align = HorizontalAlignment.Right };
        AddChild(_says);
        Resized += () => (_says.Position, _says.Size) = (new(Size.X - Digits, 0), new(Digits, Size.Y));
        FocusEntered += QueueRedraw;
        FocusExited += QueueRedraw;
    }

    public int Now { get; private set; }

    public override void _GuiInput(InputEvent happened)
    {
        if (happened is InputEventMouseButton { ButtonIndex: MouseButton.Left } button)
        {
            _isHeld = button.Pressed;
            if (_isHeld) MoveTo(button.Position.X);
            AcceptEvent();
        }
        else if (happened is InputEventMouseMotion motion && _isHeld) MoveTo(motion.Position.X);
        else if (happened.IsActionPressed("ui_left", true)) { Set(Now - Step); AcceptEvent(); }
        else if (happened.IsActionPressed("ui_right", true)) { Set(Now + Step); AcceptEvent(); }
    }

    public override void _Draw()
    {
        float at = From + Now * Way / Most;
        Rect2 track = new(0, (Size.Y - Track) / 2, Size.X - Digits, Track);
        Drawn.Of("scroll-bar").Print(this, track, Colours.Rest with { Ground = Colours.Sunk });
        if (Now > 0) Drawn.Of("scroll-bar").Print(this, track with { Size = new(at + Track / 2, Track) }, Colours.Deed with { Line = Colours.Ink });
        Drawn.Of("knob").Print(this, new(at - Knob / 2, (Size.Y - Knob) / 2, Knob, Knob), _isHeld ? Colours.Pressed : Colours.Rest);
        if (HasFocus(true)) DrawRect(track.Grow(10), Colours.Focus, false, 3, true);
    }

    private static float From => Knob / 2;
    private float Way => Size.X - Digits - Knob;

    private void MoveTo(float x) => Set((int)MathF.Round((x - From) / Way * Most));

    private void Set(int to)
    {
        to = Math.Clamp(to, 0, Most);
        if (to == Now) return;
        Now = to;
        _says.Text = $"{to}";
        QueueRedraw();
        _moved(to);
    }
}
