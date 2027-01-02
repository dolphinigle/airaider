using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>
/// One sheet that scrolls down, of parts of any height. Only those in sight are on the screen, so its pictures are opened as they come and let go behind it.
/// </summary>
public sealed partial class LongSheet : Control
{
    private const float Gap = 12, WheelStep = 190, KeyStep = 90, Glides = .45f;
    private readonly List<(Control Part, float Top)> _parts = [];
    private readonly Control _sight = new() { ClipContents = true, MouseFilter = MouseFilterEnum.Pass };
    private readonly Rail _rail;
    private Tween? _gliding;

    public LongSheet()
    {
        (_rail, FocusMode) = (new(ScrollTo), FocusModeEnum.All);
        AddChild(_sight);
        AddChild(_rail);
        Resized += Place;
    }

    /// <summary>So wide its parts can be.</summary>
    public static float WideIn(float wide) => wide - Rail.Wide - Gap;

    /// <summary>How far it is scrolled, in pixels.</summary>
    public float At { get; private set; }
    /// <summary>How long it is.</summary>
    public float Whole { get; private set; }
    public event Action? Scrolled;
    /// <summary>It lies in this one as its last part: the wheel turns that until this is wholly in sight, and again once this is back at its top.</summary>
    public LongSheet? Around { get; set; }
    private bool IsAtEnd => At >= Whole - Size.Y - 1;

    /// <summary>Other parts, each with its size, from the top. They are the sheet's from now on.</summary>
    public void Show(IEnumerable<Control> parts)
    {
        Clear();
        Whole = 0;
        foreach (Control part in parts)
        {
            _parts.Add((part, Whole));
            Whole += part.Size.Y;
        }
        ScrollTo(0);
    }

    public float TopOf(Control part) => _parts.First(one => one.Part == part).Top;

    /// <summary>The last that begins no lower than this far into what is in sight.</summary>
    /// <param name="share">Of what is in sight.</param>
    public Control? PartAt(float share) => _parts.LastOrDefault(one => one.Top <= At + Size.Y * share).Part;

    public void ScrollTo(float place)
    {
        At = Math.Clamp(place, 0, Math.Max(0, Whole - Size.Y));
        foreach ((Control part, float top) in _parts)
        {
            bool isInSight = top < At + Size.Y && top + part.Size.Y > At;
            if (isInSight && part.GetParent() is null) _sight.AddChild(part);
            else if (!isInSight && part.GetParent() is not null) _sight.RemoveChild(part);
            part.Position = new(0, MathF.Round(top - At));
        }
        _rail.Show(At, Size.Y, Whole);
        Scrolled?.Invoke();
    }

    public void GlideTo(Control part)
    {
        _gliding?.Kill();
        _gliding = CreateTween().SetTrans(Tween.TransitionType.Cubic).SetEase(Tween.EaseType.InOut);
        _gliding.TweenMethod(Callable.From<float>(ScrollTo), At, TopOf(part), Glides);
    }

    public override void _Ready() => Place();

    public override void _GuiInput(InputEvent happened)
    {
        float? by = happened switch
        {
            InputEventMouseButton { Pressed: true, ButtonIndex: MouseButton.WheelDown } => WheelStep,
            InputEventMouseButton { Pressed: true, ButtonIndex: MouseButton.WheelUp } => -WheelStep,
            _ when happened.IsActionPressed("ui_down", allowEcho: true) => KeyStep,
            _ when happened.IsActionPressed("ui_up", allowEcho: true) => -KeyStep,
            _ when happened.IsActionPressed("ui_page_down", allowEcho: true) => Size.Y - KeyStep,
            _ when happened.IsActionPressed("ui_page_up", allowEcho: true) => KeyStep - Size.Y,
            _ => null,
        };
        if (by is not { } far || Around is { } around && (far > 0 ? !around.IsAtEnd : At <= 0)) return;
        _gliding?.Kill();
        ScrollTo(At + far);
        AcceptEvent();
    }

    public override void _Notification(int what)
    {
        // Those out of sight are nobody's children.
        if (what == NotificationPredelete) Clear();
    }

    private void Place()
    {
        _sight.Size = new(WideIn(Size.X), Size.Y);
        (_rail.Position, _rail.Size) = (new(Size.X - Rail.Wide, 0), new(Rail.Wide, Size.Y));
        ScrollTo(At);
    }

    private void Clear()
    {
        foreach ((Control part, _) in _parts)
        {
            if (!IsInstanceValid(part)) continue;
            part.GetParent()?.RemoveChild(part);
            part.Free();
        }
        _parts.Clear();
    }
}
