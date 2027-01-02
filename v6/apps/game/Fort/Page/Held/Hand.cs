using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Held;

/// <summary>
/// The player's hand with somebody in it (point 3286): they hang from the pointer by the scruff and swing. A press that moves drags them; a plain press picks
/// them up as well, and the next one puts them down. It lies over its page and sees every press first.
/// </summary>
internal sealed partial class Hand : Control
{
    private const float Centimetre = .75f, OnCard = .3f, ReachesUp = 25, BeforeADrag = 7, NoteBeside = 52, NoteUp = 34, HandWide = 120;
    private const double Longest = .8, FliesHome = .3, FliesDown = .33, NoteStays = 1.7;
    private const float Arc = 46;

    private enum Doing { Nothing, Pressing, Holding, Waiting, Flying }

    private readonly KitTools _kit;
    private readonly IGround _ground;
    private readonly Control _hangs = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly Figure _figure;
    private readonly Note _note;
    private readonly HeldCard _card;
    private readonly Swing _swing = new();
    private Doing _doing;
    private PersonView? _who;
    private Vector2 _pointer, _pressedAt;
    private bool _isDragged;
    private string _pose = "";
    private float _body;
    private PlaceSays? _says;
    private double _waits;

    public Hand(KitTools kit, IGround ground)
    {
        (_kit, _ground, MouseFilter) = (kit, ground, MouseFilterEnum.Ignore);
        _figure = new(kit);
        _note = new(kit) { Visible = false };
        _card = new(kit);
        _hangs.Visible = false;
        _hangs.AddChild(_figure);
    }

    /// <summary>Whom it holds.</summary>
    public PersonView? Holds => _doing is Doing.Holding ? _who : null;

    /// <summary>Nobody is in it, and whoever was has landed.</summary>
    internal bool IsEmpty => _doing == Doing.Nothing;

    /// <summary>They hang where the pointer is and no longer swing after it.</summary>
    internal bool HasFollowed => _swing.At.DistanceTo(_pointer - new Vector2(0, ReachesUp)) < 4;

    /// <summary>What the place under them says.</summary>
    internal PlaceSays? Says => _says;

    public override void _Ready()
    {
        SetAnchorsAndOffsetsPreset(LayoutPreset.FullRect);
        foreach (Control part in new Control[] { _card, _hangs, _note }) AddChild(part);
    }

    public override void _Input(InputEvent happened)
    {
        if (!IsVisibleInTree()) return;
        InputEvent here = MakeInputLocal(happened);
        switch (here)
        {
            case InputEventMouseMotion motion:
                _pointer = motion.Position;
                if (_doing == Doing.Pressing && _pointer.DistanceTo(_pressedAt) > BeforeADrag) Lift(isDragged: true);
                if (_doing is Doing.Pressing or Doing.Holding) GetViewport().SetInputAsHandled();
                break;
            case InputEventMouseButton { ButtonIndex: MouseButton.Left } button:
                _pointer = button.Position;
                if (button.Pressed ? Down() : Up()) GetViewport().SetInputAsHandled();
                break;
            case InputEventMouseButton { ButtonIndex: MouseButton.Right, Pressed: true } button when _doing == Doing.Nothing && _ground.PersonAt(button.Position) is { } who:
                GetViewport().SetInputAsHandled();
                _kit.Meets(who.Unit);
                break;
            default:
                if (_doing != Doing.Holding || !happened.IsActionPressed("ui_cancel")) break;
                GetViewport().SetInputAsHandled();
                Home();
                break;
        }
    }

    public override void _Notification(int what)
    {
        // Another window has the pointer now; nobody hears it let go.
        if (what == NotificationApplicationFocusOut && _doing == Doing.Holding && _isDragged) Home();
    }

    public override void _Process(double delta)
    {
        float seconds = Math.Min(.03f, (float)delta);
        if (_doing == Doing.Holding)
        {
            _swing.Follow(_pointer - new Vector2(0, ReachesUp), seconds);
            Place();
            Vector2 body = _swing.At + new Vector2(0, _body);
            _ground.Holds(body, seconds);
            Say(_ground.Over(body));
        }
        else if (_doing == Doing.Waiting) Land(delta);
    }

    /// <summary>For pictures and tests, without a pointer: they hang at one place, go to another, and home.</summary>
    internal void Hold(PersonView who, Vector2 at)
    {
        (_who, _pointer) = (who, at);
        Lift(isDragged: true);
    }

    internal void Point(Vector2 at) => _pointer = at;
    internal void PutBack() => Home();
    internal void LetFall() => PutDown();

    private bool Down()
    {
        if (_doing == Doing.Holding) return true;
        if (_doing != Doing.Nothing || _ground.PersonAt(_pointer) is not { } who) return false;
        (_doing, _who, _pressedAt) = (Doing.Pressing, who, _pointer);
        return true;
    }

    private bool Up()
    {
        switch (_doing)
        {
            case Doing.Pressing: Lift(isDragged: false); return true;
            case Doing.Holding: PutDown(); return true;
            default: return false;
        }
    }

    private void Lift(bool isDragged)
    {
        PersonView who = _who!;
        if (_ground.WhyNotHeld(who) is { } why)
        {
            _doing = Doing.Nothing;
            _kit.Sound("deny");
            _ground.Shake(who);
            Refuse(_kit.Book.Say(why), _pointer);
            return;
        }
        (_doing, _isDragged, _pose, _says) = (Doing.Holding, isDragged, "", null);
        _kit.Sound("pick-up");
        _swing.Begin(_pointer - new Vector2(0, ReachesUp));
        Pose("idle");
        (_hangs.Scale, _hangs.Visible) = (new(.7f, .7f), true);
        CreateTween().TweenProperty(_hangs, "scale", Vector2.One, .12);
        Input.SetDefaultCursorShape(Input.CursorShape.Drag);
        _ground.Lifted(who, _pointer);
        if (_ground.ShowsCard is { } side) _card.Show(who, side);
        Place();
    }

    private void Say(PlaceSays says)
    {
        if (says == _says) return;
        bool isElsewhere = !Equals(says.Place, _says?.Place);
        _says = says;
        if (isElsewhere && says.Welcome is Welcome.Good or Welcome.Best) _kit.Sound("hover");
        Pose(says.Welcome switch { Welcome.Best => "celebrate", Welcome.Refused => "angry", _ => "idle" });
        _note.Show(says);
        _note.Visible = true;
        Place();
    }

    private void Place()
    {
        (_hangs.Position, _hangs.Rotation) = (_swing.At, _swing.Turned);
        Rect2 free = _ground.Free, hand = new(_swing.At - new Vector2(HandWide / 2, 0), HandWide, 2 * _body);
        if (!_note.Visible)
        {
            _card.Follow(free, hand);
            return;
        }
        bool isLeft = _swing.At.X + NoteBeside + _note.Size.X > free.End.X;
        _note.Position = new Vector2(isLeft ? _swing.At.X - NoteBeside - _note.Size.X : _swing.At.X + NoteBeside, Math.Clamp(_swing.At.Y - NoteUp, free.Position.Y, Math.Max(free.Position.Y, free.End.Y - _note.Size.Y))).Round();
        _card.Follow(free, hand.Merge(new(_note.Position, _note.Size)));
    }

    // The scruff is where the drawing hangs; all else follows from it.
    private void Pose(string pose)
    {
        if (_pose == pose) return;
        _pose = pose;
        FigureView figure = new(_who!.Look.Name, pose);
        Pose drawn = new Figures(_kit.Tables).Of(figure);
        float each = Centimetre / drawn.PerCentimetre;
        Vector2 feet = drawn.Box.Size * drawn.Feet;
        _body = (drawn.Frame.Waist.Y - drawn.Frame.Neck.Y) * each;
        _figure.Show(figure, _who.Unit.Number, Centimetre, (feet - drawn.Frame.Neck) * each);
    }

    private void PutDown()
    {
        PlaceSays says = _ground.Over(_swing.At + new Vector2(0, _body), mustKnow: true);
        if (says.Does is null || !_ground.Drop(_who!, says))
        {
            if (says.Welcome == Welcome.Refused) KeepNote(says);
            Home();
            return;
        }
        (_says, _doing, _waits) = (says, Doing.Waiting, 0);
        End();
    }

    private void Land(double delta)
    {
        _waits += delta;
        if (_ground.PlaceOf(_who!.Unit) is not { } there)
        {
            if (_waits > Longest) Finish(isGlad: false);
            return;
        }
        Pose("idle");
        Fly(there, FliesDown, there.IsCard ? 20 : Arc, () => Arrive(there));
    }

    private void Home()
    {
        End();
        Pose("idle");
        if (_ground.PlaceOf(_who!.Unit) is { } there) Fly(there, FliesHome, 0, () => Finish(isGlad: false));
        else Finish(isGlad: false);
    }

    private void End()
    {
        _note.Visible = false;
        _card.Leave();
        Input.SetDefaultCursorShape();
        _ground.LetGo();
    }

    private void Fly(Whereabouts to, double takes, float arc, Action done)
    {
        _doing = Doing.Flying;
        Pose drawn = new Figures(_kit.Tables).Of(new(_who!.Look.Name, "idle"));
        float scale = (to.IsCard ? OnCard : to.Centimetre) / Centimetre, tall = (drawn.Box.Size.Y * drawn.Feet.Y - drawn.Frame.Neck.Y) * Centimetre / drawn.PerCentimetre * scale;
        Vector2 from = _hangs.Position, end = to.At - new Vector2(0, to.IsCard ? tall / 2 : tall);
        (float turned, float large) = (_hangs.Rotation, _hangs.Scale.X);
        Tween flies = CreateTween();
        flies.TweenMethod(Callable.From<float>(share =>
        {
            float even = share * share * (3 - 2 * share);
            _hangs.Position = new(Mathf.Lerp(from.X, end.X, even), Mathf.Lerp(from.Y, end.Y, share * share) - arc * MathF.Sin(MathF.PI * share));
            (_hangs.Rotation, _hangs.Scale) = (turned * (1 - even), Vector2.One * Mathf.Lerp(large, scale, even));
        }), 0f, 1f, takes);
        flies.TweenCallback(Callable.From(done));
    }

    private void Arrive(Whereabouts there)
    {
        PersonView who = _who!;
        PlaceSays says = _says!;
        Finish(isGlad: says.Skill is not null);
        _kit.Sound("drop");
        if (!there.IsCard) AddChild(new Dust { Position = there.At });
        float head = there.IsCard ? 40 : 190 * there.Centimetre;
        if (says.Gain != Amount.Zero) AddChild(new Gained(says.Gain) { Position = there.At + new Vector2(there.IsCard ? 40 : 46, -head * .8f) });
        if (says.Skill is not { } skill) return;
        _ground.Ask(who, skill, line =>
        {
            if (!IsInstanceValid(this) || !IsVisibleInTree()) return;
            SpeechBubble bubble = new(line);
            AddChild(bubble);
            bubble.Speak(there.At - new Vector2(0, head + 6), _ground.Free);
        });
    }

    private void Finish(bool isGlad)
    {
        (_hangs.Visible, _doing) = (false, Doing.Nothing);
        _ground.Landed(_who!, isGlad);
    }

    private void Refuse(string why, Vector2 at) => Keep(new(Welcome.Refused, [[new NoteWords(why)]], null, null), at);
    private void KeepNote(PlaceSays says) => Keep(says, _swing.At);

    /// <summary>A refusal stays a moment after they have gone.</summary>
    private void Keep(PlaceSays says, Vector2 at)
    {
        Note stays = new(_kit);
        AddChild(stays);
        stays.Show(says);
        Rect2 free = _ground.Free;
        stays.Position = new Vector2(Math.Min(at.X + NoteBeside, free.End.X - stays.Size.X), Math.Clamp(at.Y - NoteUp, free.Position.Y, free.End.Y - stays.Size.Y)).Round();
        Tween goes = stays.CreateTween();
        goes.TweenInterval(NoteStays);
        goes.TweenProperty(stays, "modulate:a", 0.0, .2);
        goes.TweenCallback(Callable.From(stays.QueueFree));
    }
}
