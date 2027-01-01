using Godot;
using Misfits.Game.Effects;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.People;
using Misfits.Game.Pictures;

namespace Misfits.Game.Battle;

/// <summary>Somebody on the stage. They move from one drawing of their sheet to the next (<see cref="Mover"/>), by the clock of the stage. They stand on their own origin; who looks to the left is mirrored, since every sheet looks right.</summary>
internal sealed partial class Actor : Node2D
{
    private const float Around = .06f;
    /// <summary>A head farther beside the feet than this has its bars over it, not over the feet: half a bar.</summary>
    private const float FarAhead = 85;
    // Whoever speaks moves a little with every word: so many times a second, and so much higher and narrower.
    private const float Words = 2.6f, WithEach = .016f;
    /// <summary>In the middle of a blow or a step nobody breathes.</summary>
    private static readonly HashSet<string> Held = ["walk", "walk-b", "windup", "attack", "hurt", "defeated"];
    private static readonly Shader Shader_ = GD.Load<Shader>("res://Battle/actor.gdshader");
    private readonly Figures _figures;
    private readonly string _sheet;
    private readonly ShaderMaterial _look = new() { Shader = Shader_ };
    private readonly Body _body;
    private readonly Picture _picture;
    private readonly Shadow _shadow;
    private readonly long _number;
    private readonly float _high, _ahead;
    private readonly Bending _bending;
    private readonly Mover _mover;
    private Pose _pose = null!;
    private IdAtFeet? _id;
    private float _spoken;

    /// <param name="sheet">"people/orc-man/cooking-2", "enemies/bandits-rogue-boss-a".</param>
    /// <param name="number">Theirs. No two breathe in step.</param>
    /// <param name="centimetre">How long one is on this stage.</param>
    public Actor(KitTools kit, string sheet, long number, float centimetre, bool looksLeft, float sharpness)
    {
        (_figures, _sheet, _number, Centimetre, LooksLeft) = (new(kit.Tables), sheet, number, centimetre, looksLeft);
        Marks = Battle.Sheet.Of(kit.Tables, sheet);
        PerPoint = centimetre / _figures.OnSheet(sheet, "idle").PerCentimetre;
        _picture = kit.Pictures.Show($"figures/{sheet}", PerPoint * sharpness);
        _picture.Changed += Fill;
        _high = (FeetOf("idle").Y - Math.Max(0, Marks.Point("idle", "crown")?.Y ?? 0)) * PerPoint;
        float feet = FeetOf("idle").X, whole = Marks.Poses["idle"].Size[0];
        (Wide, Leftmost) = (whole * PerPoint, (looksLeft ? feet - whole : -feet) * PerPoint);
        float ahead = Marks.Point("idle", "crown") is { } crown ? From(Vector2.Zero, "idle", crown).X : 0;
        _ahead = Math.Abs(ahead) > FarAhead ? ahead : 0;
        AddChild(_shadow = Shadow.Of(kit.Tables, sheet, centimetre, share => From(Vector2.Zero, "idle", share * Marks.In("idle", [1, 1]))));
        AddChild(Surround = new() { Body = new(Wide * .8f, _high) });
        AddChild(_body = new(_picture) { Material = _look, TextureFilter = TextureFilterEnum.LinearWithMipmaps });
        AddChild(Aura);
        _bending = new(_look);
        _mover = new(pose => _figures.OnSheet(_sheet, pose), FeetOf) { StrikesAtWork = () => _figures.OnSheet(_sheet, "work-b").Strikes };
        _mover.Changed += pose =>
        {
            Dress(pose);
            Changed?.Invoke(pose);
        };
        Take("idle");
    }

    /// <summary>Another drawing of them is seen: the moment of a blow.</summary>
    public event Action<string>? Changed;

    public Sheet Marks { get; }
    public Around Surround { get; }
    /// <summary>What lies on them and goes where they go.</summary>
    public EffectPlayer Aura { get; } = new() { MostLasting = 2 };
    public Vector2 Home { get; set; }
    public float Centimetre { get; }
    public bool LooksLeft
    {
        get;
        set
        {
            field = value;
            if (_body is not null) Lie();
        }
    }
    /// <summary>What they do; while they work, which drawing of it is seen.</summary>
    public string Pose => _mover.Pose == "work" ? _mover.Now.Pose : _mover.Pose;
    /// <summary>How fast they work.</summary>
    public float Pace { set => _mover.Pace = value; }
    /// <inheritdoc cref="Mover.Works"/>
    public (float First, float Round) Works => _mover.Works;
    public bool IsSpeaking
    {
        private get;
        set
        {
            field = value;
            _spoken = 0;
            Lie();
        }
    }
    /// <summary>How many units of the stage a point of the sheet is.</summary>
    public float PerPoint { get; }
    /// <summary>Whether that place of the stage is on them, as they stand at rest.</summary>
    public bool Covers(Vector2 at) => at.X >= Position.X + Leftmost && at.X <= Position.X + Leftmost + Wide && at.Y >= Position.Y - _high && at.Y <= Position.Y;

    /// <summary>In centimetres, as they stand at rest.</summary>
    public float Tall => _high / Centimetre;

    /// <summary>How wide they are at rest, with what they hold, and where that begins beside their feet.</summary>
    public float Wide { get; }
    public float Leftmost { get; }
    /// <summary>It fills the foes' half and more: it stands nearer to us than the rest, and may run off the stage (D-1103 point 4356).</summary>
    public bool IsHuge => Wide > 800;

    /// <summary>How far they can be pushed aside in this pose before some of it leaves the stage.</summary>
    public float Within(float push, string pose)
    {
        const float Rim = 14;
        if (IsHuge) return push;
        float feet = FeetOf(pose).X, whole = Marks.Poses[pose].Size[0], left = Home.X + (LooksLeft ? feet - whole : -feet) * PerPoint, right = left + whole * PerPoint;
        float least = Math.Min(0, Rim - left), most = Math.Max(0, BattleStage.Wide - Rim - right);
        // Who is too wide for where they stand in this pose is drawn in, whether or not they are pushed.
        if (right > BattleStage.Wide - Rim) return BattleStage.Wide - Rim - right;
        if (left < Rim) return Rim - left;
        return Math.Clamp(push, least, most);
    }

    /// <summary>In centimetres, of somebody who isn't there yet.</summary>
    public static float TallOf(Tables tables, string sheet)
    {
        Sheet marks = Battle.Sheet.Of(tables, sheet);
        return (marks.Poses["idle"].Low * marks.Poses["idle"].Size[1] - Math.Max(0, marks.Point("idle", "crown")?.Y ?? 0)) / new Figures(tables).OnSheet(sheet, "idle").PerCentimetre;
    }

    /// <summary>Just over their head as they stand at rest: there their bars are, whatever they do. A beast carries its head far before its feet.</summary>
    public Vector2 Above => Position + _body.Position + new Vector2(_ahead, -_high);
    /// <summary>So far beside their home their bars stand.</summary>
    public float Ahead => _ahead;

    /// <summary>Which sheet it is stands at their feet, for whoever finds a fault in it.</summary>
    public bool HasId
    {
        set
        {
            if (value == (_id is not null)) return;
            _id?.QueueFree();
            _id = null;
            if (value) AddChild(_id = new(_sheet[(_sheet.IndexOf('/') + 1)..]));
        }
    }

    public float White { set => _look.SetShaderParameter("white", value); }
    public Color Tint { set => _look.SetShaderParameter("tint", value); }
    /// <summary>Leaning back, in radians; and where the picture is beside where they stand.</summary>
    public float Lean { set => _body.Rotation = value; }
    public Vector2 Off { set => (_body.Position, Aura.Position, _shadow.Position) = (value, value, new(value.X, 0)); }

    public void Take(string pose)
    {
        _mover.Take(pose);
        _bending.Show(_pose, _mover.Now);
    }

    /// <param name="steps">How many they have gone.</param>
    public void Walk(float steps)
    {
        _mover.Step(steps);
        _bending.Show(_pose, _mover.Now);
    }

    public void Pass(float seconds)
    {
        _mover.Pass(seconds);
        _bending.Show(_pose, _mover.Now);
        if (!IsSpeaking) return;
        _spoken += seconds;
        Lie();
    }

    private void Lie()
    {
        float higher = IsSpeaking ? WithEach * MathF.Abs(MathF.Sin(_spoken * Words * MathF.PI)) : 0;
        _body.Scale = new Vector2(LooksLeft ? -PerPoint : PerPoint, PerPoint) * new Vector2(1 - higher / 2, 1 + higher);
    }

    private void Dress(string pose)
    {
        _pose = _figures.OnSheet(_sheet, pose);
        Vector2 size = _pose.Box.Size;
        _body.Area = new Rect2(Vector2.Zero, size).Grow(Math.Max(size.X, size.Y) * Around);
        (_body.Feet, _body.Pose) = (FeetOf(pose), pose);
        Lie();
        Breathing.Dress(_look, _pose, _number);
        _look.SetShaderParameter("box", new Vector4(0, 0, size.X, size.Y));
        _look.SetShaderParameter("area", new Vector4(_body.Area.Position.X, _body.Area.Position.Y, _body.Area.Size.X, _body.Area.Size.Y));
        _look.SetShaderParameter("breathes", Held.Contains(pose) ? 0 : 1f);
        Fill();
    }

    /// <summary>A place in the picture of what they do, on the stage, even while they are still on their way to it.</summary>
    /// <param name="at">In the points of the picture.</param>
    public Vector2 OnStage(Vector2 at) => Position + _body.Position + (at - FeetOf(Pose)) * new Vector2(LooksLeft ? -PerPoint : PerPoint, PerPoint);

    public Vector2 PointOf(string name) => OnStage(Marks.Point(Pose, name) ?? Marks.Point(Pose, "chest") ?? _figures.OnSheet(_sheet, Pose).Box.Size / 2);

    /// <summary>The same from where they will stand, in another picture of a pair.</summary>
    public Vector2 From(Vector2 stands, string pose, Vector2 at) => stands + (at - FeetOf(pose)) * new Vector2(LooksLeft ? -PerPoint : PerPoint, PerPoint);

    public override void _ExitTree()
    {
        _picture.Changed -= Fill;
        _picture.Dispose();
    }

    /// <summary>The second drawing of a pair stands where the first does, so that nobody jumps: the blow lies where the wind-up says.</summary>
    private Vector2 FeetOf(string pose) => Figures.FirstOf.TryGetValue(pose, out string? first) ? FeetOf(first) - Marks.ShiftOf(first)
        : new(Marks.Point(pose, "ground")?.X ?? Marks.Poses[pose].Size[0] / 2, Marks.Poses[pose].Low * Marks.Poses[pose].Size[1]);

    private void Fill()
    {
        if (_pose is null) return;
        Vector2 whole = _picture.Size;
        _look.SetShaderParameter("cell", new Vector4(_pose.Box.Position.X / whole.X, _pose.Box.Position.Y / whole.Y, _pose.Box.Size.X / whole.X, _pose.Box.Size.Y / whole.Y));
        _body.QueueRedraw();
    }

    private sealed partial class Body(Picture picture) : Node2D
    {
        public Rect2 Area { get; set; }
        public Vector2 Feet { get; set; }
        public string Pose { get; set; } = "";

        public override void _Draw()
        {
            if (picture.Texture is { } open) Bending.Draw(this, open, new(Area.Position - Feet, Area.Size), Pose);
        }
    }
}
