using Godot;
using Misfits.Game.Kit;
using Misfits.Views;

namespace Misfits.Game.Fort;

/// <summary>The fort with its camera: the wheel goes nearer, dragging moves it.</summary>
public sealed partial class FortStage(KitTools kit) : Control
{
    private const float Step = 1.15f;
    private readonly Walks _walks = new(Random.Shared);
    private FortPicture? _picture;
    private FortCamera _camera;
    private float _farthest;
    private int _turn;
    private bool _isDragged, _isMoved;

    /// <summary>What the page's own things cover at its sides: left, top, right, bottom.</summary>
    public Vector4 Covers { get; set; }

    /// <summary>Somebody at their place shows another pose.</summary>
    internal event Action<FortPerson, string>? Posed;

    /// <summary>What it shows, once it is there.</summary>
    internal FortLayout? Layout => _picture?.Layout;
    internal FortView? View { get; private set; }

    /// <summary>What the camera sees of the fort.</summary>
    internal Rect2 Seen => _camera.View(Size);

    /// <summary>They have left their place for a moment.</summary>
    internal bool IsAway(FortPerson person) => _walks.Of(person) is not null;

    /// <summary>The camera moved: the place of everything that stands on the fort is another.</summary>
    public event Action? Moved;

    public override void _Ready()
    {
        ClipContents = true;
        Resized += Fit;
    }

    /// <summary>
    /// Another fort, or the same one changed; the camera stays where it is. What there is to draw is worked out beside the game, and a moment later the new
    /// picture takes the old one's place. Only the first one is waited for.
    /// </summary>
    /// <returns>Whether it is there: it isn't if meanwhile another one was asked for, or the page is gone.</returns>
    public async Task<bool> Show(FortView view)
    {
        int turn = ++_turn;
        FortPicture? before = _picture;
        FortDrawing drawing = before is null ? new(view, kit.Tables) : await Task.Run(() => new FortDrawing(view, kit.Tables));
        if (before is not null && IsInstanceValid(this)) await Frame();
        if (turn != _turn || !IsInstanceValid(this)) return false;
        FortPicture next = new(kit.Pictures, kit.Tables, drawing, _walks);
        if (before is not null)
        {
            // Made in one frame, drawn in the next.
            next.Visible = false;
            AddChild(next);
            next.Look(_camera, Size, Sharpness);
            await Frame();
            if (!IsInstanceValid(this)) return false;
            if (turn != _turn)
            {
                next.QueueFree();
                return false;
            }
        }
        _picture?.QueueFree();
        (_picture, View) = (next, view);
        if (next.People is { } people) people.Posed += (person, pose) => Posed?.Invoke(person, pose);
        if (before is null) AddChild(next);
        next.Visible = true;
        ShowPeople();
        MoveChild(next, 0);
        if (IsInsideTree() && Size.X > 0) Fit();
        return true;
    }

    private SignalAwaiter Frame() => ToSignal(GetTree(), SceneTree.SignalName.ProcessFrame);

    /// <summary>From near, with the ground and what stands on it; or all of the fort, if that is what is seen now.</summary>
    public void ShowHome()
    {
        if (_picture is null) return;
        FortCamera home = Home().Within(_picture.Painted, Size);
        _isMoved = true;
        Move(home.Middle.DistanceTo(_camera.Middle) * home.Scale < 2 && Mathf.IsEqualApprox(home.Scale, _camera.Scale) ? Whole() : home);
    }

    /// <summary>All of the fort, as large as it fits.</summary>
    public void ShowAll()
    {
        if (_picture is null) return;
        _isMoved = true;
        Move(Whole());
    }

    /// <summary>Goes to one place, for what is shown from elsewhere.</summary>
    public void LookAt(Vector2 at, float scale)
    {
        _isMoved = true;
        Move(new(at, scale));
    }

    /// <summary>Where a point of the fort is on the page now.</summary>
    public Vector2 OnPage(Vector2 at) => _camera.OnPage(at, Size);

    /// <summary>How large a room is on the page now.</summary>
    public float Scaling => _camera.Scale;

    public override void _GuiInput(InputEvent happened)
    {
        switch (happened)
        {
            case InputEventMouseButton { ButtonIndex: MouseButton.Left } button: _isDragged = button.Pressed; break;
            case InputEventMouseButton { Pressed: true, ButtonIndex: MouseButton.WheelUp or MouseButton.WheelDown } wheel:
                Move(_camera.Zoomed(wheel.ButtonIndex == MouseButton.WheelUp ? Step : 1 / Step, wheel.Position, Size, _farthest));
                break;
            case InputEventMouseMotion motion when _isDragged: Move(_camera with { Middle = _camera.Middle - motion.Relative / _camera.Scale }); break;
            case InputEventMouseMotion motion:
                MouseDefaultCursorShape = PersonAt(motion.Position) is null ? CursorShape.Arrow : CursorShape.PointingHand;
                return;
            default: return;
        }
        _isMoved = true;
        AcceptEvent();
    }

    // How many points of the player's screen one of the page has.
    private float Sharpness => GetViewport().GetFinalTransform().X.X;

    private Rect2 Room => new Rect2(Covers.X, Covers.Y, Size.X - Covers.X - Covers.Z, Size.Y - Covers.Y - Covers.W).GrowIndividual(-60, -30, -60, -30);

    private FortCamera Whole() => FortCamera.Showing(_picture!.Layout.Bounds, Room, Size);

    // A fort is at most five rooms wide but up to twenty storeys high: all of it at once is small. So the first look goes to the ground, as near as the
    // fort's width allows, with the first cellar at the bottom.
    private FortCamera Home()
    {
        const float Nearer = 1.45f, Most = .3f, CellarsSeen = 1.2f;
        Rect2 all = _picture!.Layout.Bounds, free = Room;
        float scale = Math.Min(Most, Math.Min(Whole().Scale * Nearer, free.Size.X / all.Size.X));
        float bottom = Math.Min(all.End.Y, CellarsSeen * FortLayout.Storey), top = bottom - free.Size.Y / scale;
        return FortCamera.Showing(new(all.Position.X, top, all.Size.X, bottom - top), free, Size);
    }

    private void Fit()
    {
        if (_picture is null) return;
        // As far away as the painted land reaches, and never so near that the whole fort can't be seen.
        _farthest = Math.Max(Size.X / _picture.Painted.Size.X, Math.Min(Whole().Scale, Size.X / _picture.Painted.Size.X * 1.2f));
        // Until the player has moved it, the camera goes with the page's size.
        Move(_isMoved ? _camera : Home());
    }

    private void Move(FortCamera to)
    {
        _camera = (to with { Scale = Math.Max(to.Scale, _farthest) }).Within(_picture!.Painted, Size);
        Look();
    }

    private void Look()
    {
        _picture?.Look(_camera, Size, Sharpness);
        Moved?.Invoke();
    }
}
