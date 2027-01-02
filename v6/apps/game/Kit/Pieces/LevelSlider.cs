using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>A whole number, from 0 to 100 unless it is told otherwise, dragged or moved with the arrow keys; it stands beside its track.</summary>
public sealed partial class LevelSlider : Control
{
    private const float High = 42, Track = 20, Knob = 38, Digits = 62;
    private readonly int _least, _most, _grain;
    private readonly Action<int> _moved;
    private readonly Words _says;
    private bool _isHeld;

    /// <param name="grain">It is always so many times this.</param>
    public LevelSlider(int now, Action<int> moved, int least = 0, int most = 100, int grain = 1)
    {
        (_moved, Now, _least, _most, _grain) = (moved, now, least, most, grain);
        CustomMinimumSize = new(420, High);
        FocusMode = FocusModeEnum.All;
        MouseDefaultCursorShape = CursorShape.PointingHand;
        _says = new($"{now}", TextSize.Strong, Weight.Bold) { Align = HorizontalAlignment.Right };
        AddChild(_says);
        Resized += Lay;
        FocusEntered += QueueRedraw;
        FocusExited += QueueRedraw;
    }

    public int Now { get; private set; }

    /// <summary>How far an arrow key goes.</summary>
    public int Step { get; init; } = 5;

    /// <summary>It tells where it is only when it is let go: what it moves is too large to come along.</summary>
    public bool TellsWhenLetGo { get; init; }

    /// <summary>It was set elsewhere.</summary>
    public void Show(int now)
    {
        Now = now;
        _says.Text = $"{now}";
        QueueRedraw();
    }

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Lay();

    public override void _GuiInput(InputEvent happened)
    {
        if (happened is InputEventMouseButton { ButtonIndex: MouseButton.Left } button)
        {
            _isHeld = button.Pressed;
            if (_isHeld) MoveTo(button.Position.X);
            else if (TellsWhenLetGo) _moved(Now);
            AcceptEvent();
        }
        else if (happened is InputEventMouseMotion motion && _isHeld) MoveTo(motion.Position.X);
        else if (happened.IsActionPressed("ui_left", true)) { Set(Now - Step); AcceptEvent(); }
        else if (happened.IsActionPressed("ui_right", true)) { Set(Now + Step); AcceptEvent(); }
    }

    public override void _Draw()
    {
        float at = From + (Now - _least) * Way / (_most - _least);
        Rect2 track = new(0, (Size.Y - Track) / 2, Size.X - Digits, Track);
        Drawn.Of("scroll-bar").Print(this, track, Colours.Rest with { Ground = Colours.Sunk });
        if (Now > _least) Drawn.Of("scroll-bar").Print(this, track with { Size = new(at + Track / 2, Track) }, Colours.Deed with { Line = Colours.Ink });
        Drawn.Of("knob").Print(this, new(at - Knob / 2, (Size.Y - Knob) / 2, Knob, Knob), _isHeld ? Colours.Pressed : Colours.Rest);
        if (HasFocus(true)) DrawRect(track.Grow(10), Colours.Focus, false, 3, true);
    }

    private void Lay() => (_says.Position, _says.Size) = (new(Size.X - Digits, 0), new(Digits, Size.Y));
    private static float From => Knob / 2;
    private float Way => Size.X - Digits - Knob;

    private void MoveTo(float x) => Set((int)MathF.Round((_least + (x - From) / Way * (_most - _least)) / _grain) * _grain);

    private void Set(int to)
    {
        to = Math.Clamp(to, _least, _most);
        if (to == Now) return;
        Show(to);
        if (!_isHeld || !TellsWhenLetGo) _moved(to);
    }
}
