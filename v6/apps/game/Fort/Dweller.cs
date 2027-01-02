using Godot;
using Misfits.Game.People;
using Misfits.Game.Pictures;

namespace Misfits.Game.Fort;

/// <summary>Somebody in the fort: one drawing that breathes and moves, with its light and its shadow on the wall (people.gdshader). It holds its sheet only while the camera sees it.</summary>
internal sealed partial class Dweller : Node2D
{
    // How far shadow and light reach beyond the drawing, in units of the fort; and what the breath needs, as a share of its height.
    private const float Around = 16, Beside = 64, Breath = .035f, Easy = 10;
    private static readonly StringName Fort = "fort", Side = "side", Box = "box", Area = "area", Cell = "cell";
    private static readonly Shader Look_ = GD.Load<Shader>("res://Fort/shaders/people.gdshader");

    private readonly PictureLoader _pictures;
    private readonly Figures _figures;
    private readonly ShaderMaterial _look = new() { Shader = Look_ };
    private readonly Bending _bending;
    private readonly Mover _mover;
    private Pose? _pose;
    private Rect2 _area;
    private Picture? _sheet;
    private Rect2 _view;
    private float _scale, _centimetre;
    private bool _isMirrored;

    public Dweller(PictureLoader pictures, Figures figures, FortPerson person)
    {
        (_pictures, _figures, Person, Material, TextureFilter) = (pictures, figures, person, _look, TextureFilterEnum.Linear);
        Visible = false;
        float own = Breathing.ShareOf(person.Who.Unit.Number);
        _bending = new(_look);
        _mover = new(PoseOf, pose => PoseOf(pose).Box.Size * PoseOf(pose).Feet) { Pace = .85f + .3f * own, StrikesAtWork = () => PoseOf("work-b").Strikes };
        _mover.Changed += pose =>
        {
            Dress();
            Changed?.Invoke(pose);
        };
    }

    /// <summary>Another drawing of them is seen: the moment of a blow.</summary>
    public event Action<string>? Changed;

    public FortPerson Person { get; }
    public FootShadow Shadow { get; } = new();
    public bool IsOnTheWay { get; set; }
    public float Centimetre => _centimetre;

    /// <summary>The player has them in hand: they aren't here.</summary>
    public bool IsHeld
    {
        get;
        set
        {
            if (field == value) return;
            field = value;
            See();
        }
    }

    /// <summary>Whether this point of the fort is on them.</summary>
    public bool IsAt(Vector2 at)
    {
        if (!Visible || _pose is null) return false;
        Vector2 size = _pose.SizeAt(_centimetre);
        return new Rect2(Position - size * new Vector2(.5f, _pose.Feet.Y), size).Grow(Easy).HasPoint(at);
    }

    /// <param name="pose">What they do there, whichever drawing of it is seen.</param>
    public void Do(string pose)
    {
        // Nobody begins their work in step with others.
        if (pose != _mover.Pose) _mover.Take(pose, Breathing.ShareOf(Person.Who.Unit.Number));
    }

    /// <param name="steps">How many they have gone.</param>
    public void Walk(float steps)
    {
        _mover.Step(steps);
        if (Visible) _bending.Show(_pose!, _mover.Now);
    }

    /// <summary>Who isn't seen doesn't move.</summary>
    public void Pass(float seconds)
    {
        if (!Visible) return;
        _mover.Pass(seconds);
        _bending.Show(_pose!, _mover.Now);
    }

    public void Stand(Vector2 feet, float centimetre, bool isMirrored)
    {
        bool isMoved = feet != Position || centimetre != _centimetre;
        if (isMoved)
        {
            (Position, Shadow.Position, _centimetre) = (feet, feet, centimetre);
            Shadow.Scale = new(centimetre, centimetre);
        }
        if (isMoved || isMirrored != _isMirrored)
        {
            _isMirrored = isMirrored;
            Dress();
        }
        if (isMoved) See();
    }

    public void Look(Rect2 view, float scale)
    {
        (_view, _scale) = (view, scale);
        See();
    }

    public override void _Draw()
    {
        if (_sheet?.Texture is { } open) Bending.Draw(this, open, _area, _mover.Now.Pose);
    }

    public override void _Notification(int what)
    {
        // Not when it leaves the tree: it does so too when it goes from its place to the walkway.
        if (what == NotificationPredelete) LetGo();
    }

    private Pose PoseOf(string pose) => _figures.Of(new(Person.Who.Look.Name, pose));

    private void Dress()
    {
        // Where they stand and what they do are told one after the other.
        if (_centimetre <= 0 || _mover.Now.Pose is not { } pose) return;
        bool isFirst = _pose is null;
        _pose = PoseOf(pose);
        float each = _pose.PerCentimetre / _centimetre;
        Vector2 size = _pose.Box.Size;
        Scale = new((_isMirrored ? -1 : 1) / each, 1 / each);
        float above = Around * each + size.Y * Breath;
        Rect2 box = new(Vector2.Zero, size), area = box.GrowIndividual((_isMirrored ? Beside : Around) * each, above, (_isMirrored ? Around : Beside) * each, Around * each);
        // The drawing's own corner is the origin of all places in it; the feet are where the person stands.
        _area = new(area.Position - size * _pose.Feet, area.Size);
        Breathing.Dress(_look, _pose, Person.Who.Unit.Number);
        _look.SetShaderParameter(Fort, each);
        _look.SetShaderParameter(Side, _isMirrored ? -1f : 1f);
        _look.SetShaderParameter(Box, new Vector4(0, 0, size.X, size.Y));
        _look.SetShaderParameter(Area, new Vector4(area.Position.X, area.Position.Y, area.Size.X, area.Size.Y));
        _bending.Show(_pose, _mover.Now);
        Fill();
        // Where the camera looks may have been told before there was anything to see.
        if (isFirst) See();
    }

    private void See()
    {
        if (_pose is null || _scale <= 0) return;
        Vector2 size = _area.Size * _centimetre / _pose.PerCentimetre;
        bool isSeen = !IsHeld && _view.Intersects(new(Position - new Vector2(size.X, size.Y), size * new Vector2(2, 1.1f)));
        (Visible, Shadow.Visible) = (isSeen, isSeen);
        if (!isSeen)
        {
            LetGo();
            return;
        }
        float drawn = _scale * _centimetre / _pose.PerCentimetre;
        if (_sheet is null)
        {
            _sheet = _pictures.Show(_pose.Key, drawn);
            _sheet.Changed += Fill;
            Fill();
        }
        _sheet.Drawn = drawn;
    }

    private void Fill()
    {
        if (_sheet is not null && _pose is not null)
        {
            Vector2 whole = _sheet.Size;
            _look.SetShaderParameter(Cell, new Vector4(_pose.Box.Position.X / whole.X, _pose.Box.Position.Y / whole.Y, _pose.Box.Size.X / whole.X, _pose.Box.Size.Y / whole.Y));
        }
        QueueRedraw();
    }

    private void LetGo()
    {
        if (_sheet is null) return;
        _sheet.Changed -= Fill;
        _sheet.Dispose();
        _sheet = null;
    }
}

/// <summary>The shadow on the floor under somebody, for a centimetre of one unit.</summary>
internal sealed partial class FootShadow : Node2D
{
    private const float Wide = 38, Flat = .16f;

    public override void _Draw()
    {
        DrawSetTransform(Vector2.Zero, 0, new(1, Flat));
        DrawCircle(Vector2.Zero, Wide, new(.08f, .04f, .06f, .46f));
    }
}
