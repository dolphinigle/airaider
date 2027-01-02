using Godot;
using Misfits.Game.Kit;
using Misfits.Views;

namespace Misfits.Game.Fort;

/// <summary>The fort with its camera: the wheel goes nearer, dragging moves it.</summary>
public sealed partial class FortStage(KitTools kit) : Control
{
    private const float Step = 1.15f, StillAPress = 7;

    /// <summary>What the pointer has hold of while its button is down.</summary>
    private enum Holds { Nothing, NotYetClear, TheFort, ARoom }

    private readonly Walks _walks = new(Random.Shared);
    private FortPicture? _picture;
    private FortCamera _camera;
    private (FortCamera, Vector2, float)? _laidFor;
    private float _farthest;
    private int _turn;
    private Holds _holds;
    private bool _isMoved;
    private Vector2 _pressedAt;

    /// <summary>What the page's own things cover at its sides: left, top, right, bottom.</summary>
    public Vector4 Covers
    {
        get;
        set
        {
            if (field == value) return;
            field = value;
            if (!_isMoved && _picture is not null) Move(Home());
        }
    }

    /// <summary>Somebody at their place shows another pose.</summary>
    internal event Action<FortPerson, string>? Posed;

    /// <summary>What it shows, once it is there.</summary>
    internal FortLayout? Layout => _picture?.Layout;
    internal FortView? View { get; private set; }

    /// <summary>What the camera sees of the fort.</summary>
    internal Rect2 Seen => _camera.View(Size);

    /// <summary>They have left their place for a moment.</summary>
    internal bool IsAway(FortPerson person) => _walks.Of(person) is not null;

    /// <summary>What the page's own things leave free of it.</summary>
    internal Rect2 InSight => new(Covers.X, Covers.Y, Size.X - Covers.X - Covers.Z, Size.Y - Covers.Y - Covers.W);

    /// <summary>A press that didn't move the camera, where the pointer is, and where a dragged room was let go.</summary>
    public event Action<Vector2>? Pressed, Pointed, Dropped;

    /// <summary>A double click. Whoever takes it says so; otherwise it is two presses.</summary>
    internal Func<Vector2, bool>? Opens { private get; set; }

    /// <summary>Something held down and moved. Whoever takes it drags it from now on; otherwise the fort is moved.</summary>
    internal Func<Vector2, bool>? Drags { private get; set; }

    /// <summary>Something can be pressed there.</summary>
    internal Func<Vector2, bool>? IsPressable { private get; set; }

    /// <summary>Only the building: nobody in it, and nothing that hangs or stands before its walls (points 2794, 2799).</summary>
    public bool IsBare
    {
        get;
        set
        {
            if (field == value) return;
            field = value;
            if (View is { } view) _ = Show(view);
        }
    }

    /// <summary>Even the first fort is made piece by piece, beside whatever else goes on.</summary>
    internal bool ComesInTurns { private get; init; }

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
        bool isBare = IsBare;
        FortPicture? before = _picture;
        bool isWaitedFor = before is null && !ComesInTurns;
        FortDrawing drawing = isWaitedFor ? new(view, kit.Tables, IsBare) : await Task.Run(() => new FortDrawing(view, kit.Tables, isBare));
        if (!isWaitedFor && IsInstanceValid(this)) await Frame();
        if (turn != _turn || !IsInstanceValid(this)) return false;
        FortPicture next = new(kit.Pictures, kit.Tables, drawing);
        (FortCamera, Vector2, float)? seenFrom = null;
        if (!isWaitedFor)
        {
            // Made piece by piece under the old one, then shown at once.
            if (before is not null) seenFrom = (_camera, Size, Sharpness);
            next.Visible = false;
            AddChild(next);
            foreach (Action piece in next.Pieces(_walks, seenFrom)) kit.Turns.Take(next, piece);
            while (!next.IsWhole && turn == _turn)
            {
                await Frame();
                if (!IsInstanceValid(this)) return false;
            }
            if (turn != _turn)
            {
                next.QueueFree();
                return false;
            }
        }
        else foreach (Action piece in next.Pieces(_walks, look: null)) piece();
        _picture?.QueueFree();
        (_picture, View) = (next, view);
        if (next.People is { } people) people.Posed += (person, pose) => Posed?.Invoke(person, pose);
        if (isWaitedFor) AddChild(next);
        next.Visible = true;
        ShowPeople();
        MoveChild(next, 0);
        _laidFor = seenFrom;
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

    /// <summary>A layer with words in every room opens: the ground with the first cellar, as near as the fort's width allows. Who is near enough already stays there.</summary>
    public void ComeNearer()
    {
        if (_picture is null || _camera.Scale >= Widest()) return;
        _isMoved = true;
        Move(AtTheGround(Widest()));
    }

    /// <summary>One of these is to be seen whole beside what the page covers: if none is, the camera moves as little as it can.</summary>
    public void BringIntoView(IEnumerable<Rect2> frames)
    {
        Rect2 free = Room;
        if (_picture is null || frames.Select(frame => Past(OnPage(frame), free)).OrderBy(past => past.LengthSquared()).FirstOrDefault() is var least && least == Vector2.Zero) return;
        Move(_camera with { Middle = _camera.Middle + least / _camera.Scale });
    }

    // How far it reaches past the sides of the free part.
    private static Vector2 Past(Rect2 frame, Rect2 free) =>
        new(Math.Max(0, frame.End.X - free.End.X) + Math.Min(0, frame.Position.X - free.Position.X), Math.Max(0, frame.End.Y - free.End.Y) + Math.Min(0, frame.Position.Y - free.Position.Y));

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
            case InputEventMouseButton { ButtonIndex: MouseButton.Left } button:
                AcceptEvent();
                if (button.Pressed) Down(button);
                else Up(button.Position);
                return;
            // The left button picks, the middle one takes hold of the fort (D-1103 point 4614).
            case InputEventMouseButton { ButtonIndex: MouseButton.Middle } button:
                AcceptEvent();
                _holds = button.Pressed ? Holds.TheFort : Holds.Nothing;
                return;
            case InputEventMouseButton { Pressed: true, ButtonIndex: MouseButton.WheelUp or MouseButton.WheelDown } wheel:
                Move(_camera.Zoomed(wheel.ButtonIndex == MouseButton.WheelUp ? Step : 1 / Step, wheel.Position, Size, _farthest));
                break;
            case InputEventMouseMotion motion when _holds is Holds.NotYetClear:
                if (motion.Position.DistanceTo(_pressedAt) >= StillAPress) _holds = Drags?.Invoke(_pressedAt) == true ? Holds.ARoom : Holds.Nothing;
                return;
            case InputEventMouseMotion motion when _holds is Holds.TheFort: Move(_camera with { Middle = _camera.Middle - motion.Relative / _camera.Scale }); break;
            case InputEventMouseMotion motion:
                MouseDefaultCursorShape = PersonAt(motion.Position) is null && IsPressable?.Invoke(motion.Position) != true ? CursorShape.Arrow : CursorShape.PointingHand;
                Pointed?.Invoke(motion.Position);
                return;
            default: return;
        }
        _isMoved = true;
        AcceptEvent();
    }

    private void Down(InputEventMouseButton button)
    {
        (_pressedAt, _holds) = (button.Position, Holds.NotYetClear);
        if (button.DoubleClick && Opens?.Invoke(button.Position) == true) _holds = Holds.Nothing;
    }

    private void Up(Vector2 at)
    {
        Holds held = _holds;
        _holds = Holds.Nothing;
        if (held is Holds.ARoom) Dropped?.Invoke(at);
        else if (held is Holds.NotYetClear) Pressed?.Invoke(at);
    }

    // How many points of the player's screen one of the page has.
    private float Sharpness => GetViewport().GetFinalTransform().X.X;

    private Rect2 Room => new Rect2(Covers.X, Covers.Y, Size.X - Covers.X - Covers.Z, Size.Y - Covers.Y - Covers.W).GrowIndividual(-60, -30, -60, -30);

    private FortCamera Whole() => FortCamera.Showing(_picture!.Layout.Bounds, Room, Size);

    // A fort is at most five rooms wide but up to twenty storeys high: all of it at once is small. So the first look goes to the ground, as near as the
    // fort's width allows, with the first cellar at the bottom.
    private FortCamera Home()
    {
        const float Nearer = 1.45f;
        return AtTheGround(Math.Min(Widest(), Whole().Scale * Nearer));
    }

    /// <summary>As near as all its columns fit beside each other, but never nearer than people look well.</summary>
    private float Widest() => Math.Min(.3f, Room.Size.X / _picture!.Layout.Bounds.Size.X);

    private FortCamera AtTheGround(float scale)
    {
        const float CellarsSeen = 1.2f;
        Rect2 all = _picture!.Layout.Bounds, free = Room;
        // Where one builds, the next cellar is dug below what is there.
        float bottom = IsBare ? CellarsSeen * FortLayout.Storey : Math.Min(all.End.Y, CellarsSeen * FortLayout.Storey), top = bottom - free.Size.Y / scale;
        return FortCamera.Showing(new(all.Position.X, top, all.Size.X, bottom - top), free, Size);
    }

    private void Fit()
    {
        if (_picture is null) return;
        // The widest view the land was laid out for; for a fort that is larger still until all of it is seen, as far as the land is painted.
        _farthest = Math.Max(Size.X / _picture.Painted.Size.X, Math.Min(Whole().Scale, Size.X / LandPicture.WidestView));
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
        // A new picture of the fort was made for where the camera is; mostly it is there still.
        if (_laidFor != (_camera, Size, Sharpness)) _picture?.Look(_camera, Size, Sharpness);
        _laidFor = null;
        Moved?.Invoke();
    }
}
